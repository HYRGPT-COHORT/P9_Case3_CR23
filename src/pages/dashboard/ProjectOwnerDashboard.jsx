import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./ProjectOwnerDashboard.css";
import SideBar from "../../components/common/SideBar";
import IssueStatus from "../../components/common/IssueStatus";
import IssueCard from "../../components/common/IssueCard";
import ProjectDashboard from "../projects/ProjectDashboard";
import { AuthContext } from "../../context/AuthContext";
import { useSearch } from "../../context/SearchContext";
import { getProjectsByOwnerId, getIssuesByProjectId, retrieveAllProjects } from "../../services/projectService";
import { getIssuesByOwnerId } from "../../services/issueService";
import { retrieveAllUsers } from "../../services/userService";
import { getUserId, getSidebarUser } from "../../utils";
import { ROUTES } from "../../constants/routes";

function normStatus(s) {
  const v = String(s ?? "")
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");
  if (v === "TODO") return "TO_DO";
  if (v === "TO_DO") return "TO_DO";
  if (v === "IN_PROGRESS") return "DEVELOPMENT";
  if (v === "DEV") return "DEVELOPMENT";
  if (v === "DEVELOPMENT") return "DEVELOPMENT";
  if (v === "TEST") return "TESTING";
  if (v === "TESTING") return "TESTING";
  if (v === "DONE") return "COMPLETED";
  if (v === "COMPLETED") return "COMPLETED";
  return v || "TO_DO";
}

export default function ProjectOwnerDashboard() {
  const ctx = useContext(AuthContext);
  const { searchQuery } = useSearch();
  const location = useLocation();

  const currentUser =
    ctx?.user ??
    ctx?.authState?.user ??
    ctx?.authState?.currentUser ??
    ctx?.authState ??
    {};

  const ownerId = getUserId(currentUser);

  //get sidebar user details from userHelpers
  const sidebarUser = getSidebarUser(currentUser);

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);

  const [projectsCreatedCount, setProjectsCreatedCount] = useState(0);
  const [issuesCreatedCount, setIssuesCreatedCount] = useState(0);

  const [selectedAssigneeId, setSelectedAssigneeId] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("All");

  const selectedProject = useMemo(() => {
    return projects.find((p) => String(p.projectId) === String(selectedProjectId));
  }, [projects, selectedProjectId]);

  const sidebarLinks = useMemo(
    () => [
      { label: "Project Dashboard", to: ROUTES.PROJECT_OWNER_DASHBOARD, iconText: "🏠", end: true },
      { label: "Create Project", to: ROUTES.CREATE_PROJECT, iconText: "H" },
      { label: "Create Issue", to: ROUTES.CREATE_ISSUE, iconText: "+" },
    ],
    [],
  );

  useEffect(() => {
    if (!ownerId) {
      return;
    }

    (async () => {
      try {
        const [projRes, userRes, ownerIssuesRes, allProjRes] = await Promise.allSettled([
          getProjectsByOwnerId(ownerId),
          retrieveAllUsers(),
          getIssuesByOwnerId(ownerId),
          retrieveAllProjects(), 
        ]);

        let projData = projRes.status === "fulfilled" ? projRes.value.data ?? [] : [];
        const userData = userRes.status === "fulfilled" ? userRes.value.data ?? [] : [];
        const ownerIssues = ownerIssuesRes.status === "fulfilled" ? ownerIssuesRes.value.data ?? [] : [];
        const allProjects = allProjRes.status === "fulfilled" ? allProjRes.value.data ?? [] : [];

        if (projRes.status === "rejected") {
          console.error('Failed to fetch projects by owner:', projRes.reason);
        }
        if (userRes.status === "rejected") {
          console.error('Failed to fetch users:', userRes.reason);
        }
        if (ownerIssuesRes.status === "rejected") {
          console.error('Failed to fetch owner issues:', ownerIssuesRes.reason);
        }

        if (projData.length === 0 && allProjects.length > 0) {
          projData = allProjects.filter(p => p.projectOwnerId == ownerId);
        }

        setProjects(projData);
        setUsers(userData);

        setProjectsCreatedCount(projData.length);
        setIssuesCreatedCount(ownerIssues.length);

        if (projData.length > 0) {
          setSelectedProjectId(String(projData[0].projectId));
        }
      } catch (error) {
        console.error('Error in project fetch effect:', error);
      }
    })();
  }, [ownerId, location.key]);

  useEffect(() => {
    if (!selectedProjectId) {
      return;
    }

    (async () => {
      const res = await getIssuesByProjectId(selectedProjectId);
      const issuesData = res.data ?? [];
      const enrichedIssues = issuesData.map(issue => {
        const assigneeUser = users.find(u => u.userId === issue.assignee);
        
        return {
          ...issue,
          assigneeId: issue.assignee,
          assigneeName: assigneeUser?.name || "-",
          assigneeImageUrl: assigneeUser?.profile_url || "",
          assigneeProfile: assigneeUser?.profile_url || "",
        };
      });
      
      setIssues(enrichedIssues);
    })();
  }, [selectedProjectId, users]);

  const assigneeOptions = useMemo(() => {
    const map = new Map();

    issues.forEach((i) => {
      if (i.assigneeId && i.assigneeName) {
        map.set(String(i.assigneeId), { id: String(i.assigneeId), name: i.assigneeName });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter((i) => {
      const okAssignee = selectedAssigneeId === "ALL" || String(i.assigneeId) === String(selectedAssigneeId);
      const okPriority = selectedPriority === "All" || String(i.priority).toLowerCase() === String(selectedPriority).toLowerCase();

      let okSearch = true;
      if (searchQuery.trim()) {
        const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(escapeRegExp(searchQuery.trim()), "i");
        okSearch = re.test(i.summary) || re.test(i.description);
      }

      return okAssignee && okPriority && okSearch;
    });
  }, [issues, selectedAssigneeId, selectedPriority, searchQuery]);

  const grouped = useMemo(() => {
    const g = { TO_DO: [], DEVELOPMENT: [], TESTING: [], COMPLETED: [] };
    filteredIssues.forEach((i) => {
      const s = normStatus(i.status);
      if (!g[s]) g[s] = [];
      g[s].push(i);
    });
    return g;
  }, [filteredIssues]);

  const ownerName = sidebarUser.name;

  const handleProjectChange = (projectId) => {
    setSelectedProjectId(projectId);
    setSelectedAssigneeId("ALL");
    setSelectedPriority("All");
  };

  return (
    <div className="container-fluid p-0 dashboard-container">


      <div className="row g-0 dashboard-row">
        <div className="col-12 col-md-3 col-lg-2 dashboard-sidebar">
          <SideBar
            user={sidebarUser}
            counts={{ projects: projectsCreatedCount, issues: issuesCreatedCount }}
            links={sidebarLinks}
          />
        </div>

        <div className="col-12 col-md-9 col-lg-10 dashboard-content">
          <div className="container-fluid py-3">
            {projects.length === 0 ? (
              <div className="dashboard-error-container">
                <div className="dashboard-error-title">
                  No Projects Available !
                </div>
                <div className="mt-3">
                  <Link to="/projectOwner/createProject" className="btn btn-warning">
                    Create Project
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-2 dashboard-title">
                  PROJECT DASHBOARD
                </div>

                <ProjectDashboard
                  projects={projects}
                  selectedProjectId={selectedProjectId}
                  onProjectChange={handleProjectChange}
                  selectedProject={selectedProject}
                  ownerName={ownerName}
                  assigneeOptions={assigneeOptions}
                  selectedAssigneeId={selectedAssigneeId}
                  onAssigneeChange={setSelectedAssigneeId}
                  selectedPriority={selectedPriority}
                  onPriorityChange={setSelectedPriority}
                />

                <div className="mt-3">
                  <div className="row g-3">
                    <div className="col-12 col-lg-3">
                      <IssueStatus title="TO DO" count={grouped.TO_DO.length} color="#DA291C" />
                      <div className="mt-2 dashboard-scroll-container">
                        {grouped.TO_DO.map((i) => (
                          <div key={i?.id ?? i?.issueId} className="mb-2">
                            <IssueCard issue={i} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-12 col-lg-3">
                      <IssueStatus title="DEVELOPMENT" count={grouped.DEVELOPMENT.length} color="#ED8B00" />
                      <div className="mt-2 dashboard-scroll-container">
                        {grouped.DEVELOPMENT.map((i) => (
                          <div key={i?.id ?? i?.issueId} className="mb-2">
                            <IssueCard issue={i} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-12 col-lg-3">
                      <IssueStatus title="TESTING" count={grouped.TESTING.length} color="#007CB0" />
                      <div className="mt-2 dashboard-scroll-container">
                        {grouped.TESTING.map((i) => (
                          <div key={i?.id ?? i?.issueId} className="mb-2">
                            <IssueCard issue={i} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-12 col-lg-3">
                      <IssueStatus title="COMPLETED" count={grouped.COMPLETED.length} color="#046E38" />
                      <div className="mt-2 dashboard-scroll-container">
                        {grouped.COMPLETED.map((i) => (
                          <div key={i?.id ?? i?.issueId} className="mb-2">
                            <IssueCard issue={i} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

