import React, { useContext, useEffect, useMemo, useState } from "react";
import "./AssigneeDashboard.css";
import SideBar from "../../components/common/SideBar";
import IssueStatus from "../../components/common/IssueStatus";
import IssueCard from "../../components/common/IssueCard";
import { AuthContext } from "../../context/AuthContext";
import { useSearch } from "../../context/SearchContext";
import { getIssuesByAssigneeId } from "../../services/issueService";
import { getUserId, getSidebarUser, getErrorMessage, logError } from "../../utils";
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

export default function AssigneeDashboard() {
  const ctx = useContext(AuthContext);
  const { searchQuery } = useSearch();

  const currentUser = useMemo(
    () =>
      ctx?.user ??
      ctx?.authState?.user ??
      ctx?.authState?.currentUser ??
      ctx?.authState ??
      {},
    [ctx]
  );

  const assigneeId = getUserId(currentUser);
  const sidebarUser = useMemo(() => getSidebarUser(currentUser), [currentUser]);

  const sidebarLinks = useMemo(
    () => [
      {
        label: "Assignee Dashboard",
        to: ROUTES.ASSIGNEE_DASHBOARD,
        iconText: "H",
        end: true,
      },
    ],
    [],
  );

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!assigneeId) return;

    let alive = true;
    setLoading(true);
    setServerError("");

    (async () => {
      try {
        const res = await getIssuesByAssigneeId(assigneeId);
        const data = res.data || [];

        const enrichedIssues = data.map(issue => ({
          ...issue,
          assigneeId: issue.assignee,
          assigneeName: sidebarUser.name,
          assigneeImageUrl: sidebarUser.imageUrl,
          assigneeProfile: sidebarUser.profile,
        }));
        
        if (!alive) return;
        setIssues(enrichedIssues);
      } catch (e) {
        if (!alive) return;
        logError('AssigneeDashboard', e);
        setIssues([]);
        setServerError(getErrorMessage(e, "Failed to load assigned issues"));
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [assigneeId, sidebarUser, currentUser]);

  const counts = useMemo(
    () => ({
      projects: 0,
      issues: issues.length, 
    }),
    [issues.length],
  );

  const filteredIssues = useMemo(() => {
    if (!searchQuery.trim()) return issues;
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escapeRegExp(searchQuery.trim()), "i");
    return issues.filter((iss) => re.test(iss.summary) || re.test(iss.description));
  }, [issues, searchQuery]);

  const grouped = useMemo(() => {
    const groups = { TO_DO: [], DEVELOPMENT: [], TESTING: [], COMPLETED: [] };
    filteredIssues.forEach((i) => {
      const status = normStatus(i.status);
      if (!groups[status]) groups[status] = [];
      groups[status].push(i);
    });
    return groups;
  }, [filteredIssues]);

  return (
    <div className="container-fluid p-0 assignee-dashboard-container">
      <div className="row g-0 assignee-dashboard-row">
        <div className="col-12 col-md-3 col-lg-2 assignee-dashboard-sidebar">
          <SideBar
            user={sidebarUser}
            counts={counts}
            links={sidebarLinks}
            profileCardProps={{
              showProjects: false,
              issuesCaptionLines: ["Issues", "Assigned"],
            }}
          />
        </div>

        <div
          className="col-12 col-md-9 col-lg-10 assignee-dashboard-content"
        >
          <div className="container-fluid assignee-dashboard-inner">
            <div className="assignee-dashboard-page-title">
              ASSIGNEE DASHBOARD
            </div>

            <div>
              {serverError ? (
                <div className="alert alert-danger py-2" role="alert">
                  {serverError}
                </div>
              ) : null}

              {loading ? (
                <div
                  className="bg-white border rounded p-3 assignee-dashboard-card-wrapper"
                >
                  Loading assigned issues...
                </div>
              ) : issues.length === 0 ? (
                <div
                  className="bg-white border rounded p-3 text-center assignee-dashboard-empty-container"
                >
                  <div className="assignee-dashboard-empty-text">
                    No Issues Assigned !
                  </div>
                </div>
              ) : (
                <div className="row g-3">
                  <div className="col-12 col-lg-3">
                    <IssueStatus
                      title="TO DO"
                      count={grouped.TO_DO.length}
                      color="#DA291C"
                    />
                    <div
                      className="mt-2 assignee-dashboard-scroll-container"
                    >
                      {grouped.TO_DO.map((i) => (
                        <div key={i?.id ?? i?.issueId} className="mb-2">
                          <IssueCard issue={i} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-12 col-lg-3">
                    <IssueStatus
                      title="DEVELOPMENT"
                      count={grouped.DEVELOPMENT.length}
                      color="#ED8B00"
                    />
                    <div
                      className="mt-2 assignee-dashboard-scroll-container"
                    >
                      {grouped.DEVELOPMENT.map((i) => (
                        <div key={i?.id ?? i?.issueId} className="mb-2">
                          <IssueCard issue={i} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-12 col-lg-3">
                    <IssueStatus
                      title="TESTING"
                      count={grouped.TESTING.length}
                      color="#007CB0"
                    />
                    <div
                      className="mt-2 assignee-dashboard-scroll-container"
                    >
                      {grouped.TESTING.map((i) => (
                        <div key={i?.id ?? i?.issueId} className="mb-2">
                          <IssueCard issue={i} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-12 col-lg-3">
                    <IssueStatus
                      title="COMPLETED"
                      count={grouped.COMPLETED.length}
                      color="#046E38"
                    />
                    <div
                      className="mt-2 assignee-dashboard-scroll-container"
                    >
                      {grouped.COMPLETED.map((i) => (
                        <div key={i?.id ?? i?.issueId} className="mb-2">
                          <IssueCard issue={i} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


