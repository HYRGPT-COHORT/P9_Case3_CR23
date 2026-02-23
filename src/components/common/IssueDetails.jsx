import React, { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "./IssueDetails.css";
import SideBar from "./SideBar";
import UpdateIssue from "../../pages/issues/UpdateIssue";
import { AuthContext } from "../../context/AuthContext";
import { getIssueById, getIssuesByAssigneeId, getIssuesByOwnerId } from "../../services/issueService";
import { getProjectsByOwnerId } from "../../services/projectService";
import { formatDate } from "../../utils";
import { ROUTES } from "../../constants/routes";

function pick(...vals) {
  for (const v of vals) if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  return "";
}

function toList(x) {
  if (Array.isArray(x)) return x;
  if (Array.isArray(x?.data)) return x.data;
  if (Array.isArray(x?.items)) return x.items;
  return [];
}

function toCapsLabel(v) {
  const stringValue = String(v ?? "").trim();
  return stringValue ? stringValue.toUpperCase() : "-";
}

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.filter(Boolean).map(String);
  const stringTags = String(tags).trim();
  if (!stringTags) return [];
  return stringTags.split(",").map((t) => t.trim()).filter(Boolean);
}

function formatDateTime(date) {
  if (!date) return "-";
  const stringDate = String(date);
  const dt = new Date(stringDate);
  if (Number.isNaN(dt.getTime())) return stringDate;
  return `${dt.toLocaleDateString()} | ${dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

export default function IssueDetails() {
  const { issueId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const seedIssue = location?.state?.issue || null;

  const [issue, setIssue] = useState(seedIssue);
  const [loading, setLoading] = useState(!seedIssue);
  const [error, setError] = useState("");

  const [counts, setCounts] = useState({ projects: null, issues: null });

  const [updateSuccess, setUpdateSuccess] = useState(false);

  const role = String(user?.role ?? "").toUpperCase();
  const isOwner = role === "PROJECT_OWNER" || role.includes("OWNER");
  const isAssignee = role === "ASSIGNEE" || role.includes("ASSIGNEE");

  const userId = pick(user?.id, user?.userId);

  useEffect(() => {
    let alive = true; //clean up flag

    async function loadIssue() {
      try {
        if (!issueId) return;

        if (!seedIssue) setLoading(true);
        setError("");

        const response = await getIssueById(issueId); // API call to fetch issue details
        const data = response?.data ?? response; 

        if (!alive) return;
        setIssue(data ?? null);
      } catch (e) {
        if (!alive) return; //if component unmounted, do nothing
        setError(e?.response?.data?.message || e?.response?.data?.error || "Failed to load issue details");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadIssue();
    return () => { //cleanup function to set alive to false on unmount
      alive = false;
    };
  }, [issueId]);

  useEffect(() => {
    let alive = true;

    async function loadCounts() {
      if (!userId) return;

      try {
        //owner sidebar
        if (isOwner) {
          const [issuesRes, projectsRes] = await Promise.all([
            getIssuesByOwnerId(userId), //api calls
            getProjectsByOwnerId(userId),
          ]);
          if (!alive) return;

          setCounts({
            projects: toList(projectsRes?.data).length,
            issues: toList(issuesRes?.data).length,
          });
          return;
        }
        //assignee sidebar
        if (isAssignee) {
          const issuesRes = await getIssuesByAssigneeId(userId);
          if (!alive) return;

          setCounts({
            projects: 0,
            issues: toList(issuesRes?.data).length,
          });
        }
      } catch (error) {
        console.error('Failed to load counts:', error);
      }
    }

    if (counts.projects === null || counts.issues === null) loadCounts();

    return () => {
      alive = false; //cleanup on unmount
    };
  }, [userId, isOwner, isAssignee, counts.projects, counts.issues]);

  const sidebarUser = useMemo(
    () => ({
      name: pick(user?.name,"-") || "-",
      email: pick(user?.email, "-") || "-",
      imageUrl: pick(user?.imageUrl, ""),
    }),
    [user],
  );

  const sidebarLinks = useMemo(() => {
    if (isOwner) {
      return [
        { label: "Project Dashboard", to: ROUTES.PROJECT_OWNER_DASHBOARD, iconText: "🏠", end: true },
        { label: "Create Project", to: ROUTES.CREATE_PROJECT, iconText: "H", end: false },
        { label: "Create Issue", to: ROUTES.CREATE_ISSUE, iconText: "+", end: false },
      ];
    }
    return [{ label: "Assignee Dashboard", to: ROUTES.ASSIGNEE_DASHBOARD, iconText: "🏠", end: true }];
  }, [isOwner]);

  const profileCardProps = useMemo(() => {
    if (isOwner) {
      return {
        showProjects: true,
        projectsCaptionLines: ["Projects", "Created"],
        issuesCaptionLines: ["Issues", "Created"],
      };
    }
    return {
      showProjects: false,
      issuesCaptionLines: ["Issues", "Assigned"],
    };
  }, [isOwner]);

  const safeCounts = {
    projects: counts.projects ?? 0,
    issues: counts.issues ?? 0,
  };

  const headerTitle = pick(issue?.summary, issue?.title, "-") || "-";
  const description = pick(issue?.description, "-") || "-";

  const type = toCapsLabel(pick(issue?.type) || "TASK");

  const sprint = issue?.sprint ? String(issue.sprint) : "-";
  const storyPoints = issue?.storyPoint ? String(issue.storyPoint) : "-";

  const priority = toCapsLabel(pick(issue?.priority) || "-");
  const tags = normalizeTags(pick(issue?.tags, issue?.tag, ""));

  const status = toCapsLabel(pick(issue?.status, "-"));
  const assigneeName =
    pick(issue?.assigneeName, issue?.assignee?.name, issue?.assignee, "-") || "-";

  const createdOn = formatDate(pick(issue?.createdOn,""));
  const lastUpdated = formatDateTime(pick(issue?.lastUpdated, ""));

  const onGoBack = () => {
    if (location?.key && location.key !== "default") navigate(-1);
    else navigate(isOwner ? ROUTES.PROJECT_OWNER_DASHBOARD : ROUTES.ASSIGNEE_DASHBOARD);
  };

  const onEdit = () => navigate(`/projectOwner/editIssue/${issueId}`, { state: { issue } });

  const handleUpdateSuccess = (updatedIssue) => {
    setIssue(updatedIssue);
    setUpdateSuccess(true);
    setError("");
    setTimeout(() => setUpdateSuccess(false), 3000);
  };

  const handleUpdateError = (errorMessage) => {
    setError(errorMessage);
    setUpdateSuccess(false);
  };

  return (
    <div className="container-fluid p-0 issue-details-container">
      {error ? (
        <div 
          style={{
            position: "fixed",
            top: "70px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1050,
            minWidth: "400px",
            maxWidth: "600px",
            borderRadius: "8px",
            border: "1px solid #f5c6cb",
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "12px 16px",
            fontWeight: 600,
            fontSize: "14px",
            animation: "slideDown 0.3s ease-out",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center"
          }}
        >
          <i className="bi bi-exclamation-circle-fill me-2"></i>
          {error}
        </div>
      ) : null}

      {updateSuccess ? (
        <div 
          style={{
            position: "fixed",
            top: "70px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1050,
            minWidth: "400px",
            maxWidth: "600px",
            borderRadius: "8px",
            border: "1px solid #c3e6cb",
            backgroundColor: "#d4edda",
            color: "#155724",
            padding: "12px 16px",
            fontWeight: 600,
            fontSize: "14px",
            animation: "slideDown 0.3s ease-out",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center"
          }}
        >
          <i className="bi bi-check-circle-fill me-2 issue-details-icon-lg"></i>
          Issue updated successfully!
        </div>
      ) : null}

      <div className="row g-0 issue-details-row">
        <div className="col-12 col-md-3 col-lg-2 issue-details-sidebar">
          <SideBar user={sidebarUser} counts={safeCounts} links={sidebarLinks} profileCardProps={profileCardProps} />
        </div>

        <div className="col-12 col-md-9 col-lg-10 issue-details-content">
          <div className="container-fluid py-3">
            <div className="issue-details-breadcrumb">
              <span
                role="button"
                tabIndex={0}
                onClick={onGoBack}
                onKeyDown={(e) => (e.key === "Enter" ? onGoBack() : null)}
                style={{ cursor: "pointer", textDecoration: "underline" }}
              >
                {isOwner ? "Project Board" : "Assignee Board"}
              </span>
              <span> / </span>
              <span className="issue-details-page-title">Issue Details</span>
            </div>

            {loading ? (
              <div className="bg-white border rounded p-3 issue-details-form-wrapper">
                Loading issue details...
              </div>
            ) : (
              <div className="bg-white border rounded p-3">
                <div className="issue-details-summary">
                  {headerTitle}
                </div>

                <div className="row g-3">
                  <div className="col-12 col-lg-8">
                    <div className="issue-details-desc-label">Description :</div>
                    <div className="issue-details-desc-value">{description}</div>

                    <hr className="issue-details-divider" />

                    <div className="issue-details-section-title">Details</div>

                    <div className="row issue-details-info-row">
                      <div className="col-12 col-md-6 mb-2">
                        <div>
                          <span className="issue-details-info-label">Type:</span> {type}
                        </div>
                      </div>

                      <div className="col-12 col-md-6 mb-2 text-md-end">
                        <div>
                          <span className="issue-details-info-label">Sprint:</span> {sprint}
                        </div>
                      </div>

                      <div className="col-12 col-md-6 mb-2">
                        <div className="issue-details-tags-wrapper">
                          <span className="issue-details-info-label">Tags:</span>
                          {tags.length ? (
                            tags.map((t) => (
                              <span
                                key={t}
                                style={{
                                  background: "#046E38",
                                  color: "#fff",
                                  padding: "2px 8px",
                                  borderRadius: 12,
                                  fontSize: 12,
                                  fontWeight: 800,
                                }}
                              >
                                #{t}
                              </span>
                            ))
                          ) : (
                            <span>-</span>
                          )}
                        </div>
                      </div>

                      <div className="col-12 col-md-6 mb-2 text-md-end">
                        <div>
                          <span className="issue-details-info-label">Priority:</span> {priority}
                        </div>
                      </div>

                      <div className="col-12 col-md-6 mb-2">
                        <div>
                          <span className="issue-details-info-label">Story Points:</span> {storyPoints}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-12 col-lg-4">
                    <div className="d-flex justify-content-end mb-2 issue-details-button-group">
                      {isOwner ? (
                        <button className="btn btn-dark btn-sm" onClick={onEdit}>
                          Edit Issue
                        </button>
                      ) : null}
                    </div>

                    <div className="border rounded p-3 issue-details-info-box">
                      <div className="issue-details-info-row">
                        {isAssignee ? (
                          <UpdateIssue 
                            issue={issue} 
                            onUpdateSuccess={handleUpdateSuccess}
                            onError={handleUpdateError}
                          />
                        ) : (
                          <div className="d-flex justify-content-between mb-2">
                            <span className="issue-details-info-label">Status:</span>
                            <span className="issue-details-status-value">{status}</span>
                          </div>
                        )}

                        <div className="d-flex justify-content-between mb-2">
                          <span className="issue-details-info-label">Assignee:</span>
                          <span className="issue-details-status-value">{assigneeName}</span>
                        </div>

                        <div className="d-flex justify-content-between mb-2">
                          <span className="issue-details-info-label">Created On:</span>
                          <span>{createdOn}</span>
                        </div>

                        <div className="d-flex justify-content-between">
                          <span className="issue-details-info-label">Last Updated:</span>
                          <span>{lastUpdated}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}



