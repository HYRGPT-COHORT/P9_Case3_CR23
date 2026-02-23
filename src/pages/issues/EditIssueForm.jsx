import React, { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "./EditIssueForm.css";
import SideBar from "../../components/common/SideBar";
import { AuthContext } from "../../context/AuthContext";
import { getIssueById, updateIssue, getIssuesByOwnerId } from "../../services/issueService";
import { getProjectsByOwnerId } from "../../services/projectService";
import { getUserById } from "../../services/userService";
import { getUserId, getSidebarUser } from "../../utils";
import { ROUTES } from "../../constants/routes";

export default function EditIssueForm() {
  const { issueId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const ctx = useContext(AuthContext);

  const currentUser = useMemo(() => ctx?.user || {}, [ctx]);
  const role = String(currentUser?.role || "").toUpperCase();
  const isOwner = role === "PROJECT_OWNER" || role.includes("OWNER");
  const ownerId = getUserId(currentUser);

  const seedIssue = location?.state?.issue || null;

  const [counts, setCounts] = useState({ projects: null, issues: null });

  const [issue, setIssue] = useState(seedIssue);

  const [form, setForm] = useState({
    summary: "",
    projectName: "",
    type: "TASK",
    priority: "MEDIUM",
    description: "",
    tags: "",
    sprint: "",
    story_point: "",
    status: "TO_DO",
  });

  const [initialForm, setInitialForm] = useState(null);

  const [assigneeDisplayName, setAssigneeDisplayName] = useState("");
  const [assigneeLoading, setAssigneeLoading] = useState(false);

  const [loading, setLoading] = useState(!seedIssue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isOwner) navigate(ROUTES.ASSIGNEE_DASHBOARD, { replace: true });
  }, [isOwner, navigate]);

  useEffect(() => {
    let alive = true;

    async function loadCounts() {
      try {
        if (!ownerId) return;
        const [issuesRes, projectsRes] = await Promise.all([
          getIssuesByOwnerId(ownerId),
          getProjectsByOwnerId(ownerId),
        ]);
        if (!alive) return;
        setCounts({
          projects: Array.isArray(projectsRes?.data) ? projectsRes.data.length : 0,
          issues: Array.isArray(issuesRes?.data) ? issuesRes.data.length : 0,
        });
      } catch {
        // ignore
      }
    }

    if (counts.projects === null || counts.issues === null) loadCounts();

    return () => {
      alive = false;
    };
  }, [ownerId, counts.projects, counts.issues]);

  useEffect(() => {
    let alive = true;

    async function fetchFullIssue() {
      try {
        if (!issueId) return;

        if (!seedIssue) setLoading(true);
        setError("");

        const res = await getIssueById(issueId);

        const data = res?.data ?? res;

        if (!alive) return;
        if (data) setIssue(data);
      } catch (e) {
        if (!alive) return;
        setError(e?.response?.data?.message || e?.response?.data?.error || "Failed to load issue");
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchFullIssue();

    return () => {
      alive = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issueId]); 

  useEffect(() => {
    let alive = true;

    async function initFromIssue() {
      if (!issue) return;

      const formatTags = (tags) => {
        if (!tags) return "";
        if (Array.isArray(tags)) return tags.map(t => `#${t}`).join(" ");
        return String(tags);
      };

      const next = {
        summary: issue.summary || "",
        projectName: issue.projectName || issue.project?.name || issue.project || "",
        type: issue.type || "TASK",
        priority: issue.priority || "MEDIUM",
        description: issue.description || "",
        tags: formatTags(issue.tags),
        sprint: issue.sprint ? String(issue.sprint) : "",
        story_point: issue.story_point ? String(issue.story_point) : "",
        status: issue.status || "TO_DO",
      };

      setForm(next);
      setInitialForm(next);

      const assigneeId = issue.assignee;
      if (assigneeId) {
        try {
          setAssigneeLoading(true);
          const res = await getUserById(assigneeId);
          if (!alive) return;
          const u = res?.data || res;
          setAssigneeDisplayName(u?.name || "-");
        } catch {
          if (!alive) return;
          setAssigneeDisplayName("-");
        } finally {
          if (alive) setAssigneeLoading(false);
        }
      }
    }

    initFromIssue();

    return () => {
      alive = false;
    };
  }, [issue]);

  const sidebarLinks = useMemo(
    () => [
      { label: "Project Dashboard", to: ROUTES.PROJECT_OWNER_DASHBOARD, iconText: "🏠", end: true },
      { label: "Create Project", to: ROUTES.CREATE_PROJECT, iconText: "H", end: false },
      { label: "Create Issue", to: ROUTES.CREATE_ISSUE, iconText: "+", end: false },
    ],
    [],
  );

  const profileCardProps = useMemo(
    () => ({
      showProjects: true,
      projectsCaptionLines: ["Projects", "Created"],
      issuesCaptionLines: ["Issues", "Created"],
    }),
    [],
  );

  const safeCounts = {
    projects: counts.projects ?? 0,
    issues: counts.issues ?? 0,
  };

  const sidebarUser = useMemo(
    () => getSidebarUser(currentUser),
    [currentUser],
  );

  const setField = (key) => (e) => {
    setSuccess("");
    setError("");
    setForm((p) => ({ ...p, [key]: e.target.value }));
  };

  const onReset = () => {
    if (initialForm) setForm(initialForm);
    setSuccess("");
    setError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!issueId) return;

    setSaving(true);
    setSuccess("");
    setError("");

    try {
      const payload = {
        ...issue,
        summary: form.summary,
        description: form.description,
        type: form.type,
        priority: form.priority,
        status: form.status,
        tags: form.tags,
        sprint: form.sprint ? Number(form.sprint) : null,
        story_point: form.story_point ? Number(form.story_point) : null,
      };

      await updateIssue(issueId, payload);

      setSuccess("Issue updated successfully.");
      setCounts({ projects: null, issues: null });
      setTimeout(() => navigate(ROUTES.PROJECT_OWNER_DASHBOARD), 400);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          `Update failed (${err?.response?.status || "network"})`,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid p-0 edit-issue-container">
      <div className="row g-0 edit-issue-row">
        <div className="col-12 col-md-3 col-lg-2 edit-issue-sidebar">
          <SideBar user={sidebarUser} counts={safeCounts} links={sidebarLinks} profileCardProps={profileCardProps} />
        </div>

        <div className="col-12 col-md-9 col-lg-10 edit-issue-content">
          <div className="container-fluid py-3">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="edit-issue-page-title">Edit Issue</div>
              <button className="btn btn-outline-dark btn-sm" onClick={() => navigate(-1)}>
                Back
              </button>
            </div>

            {error && <div className="alert alert-danger py-2">{error}</div>}
            {success && <div className="alert alert-success py-2">{success}</div>}

            {loading ? (
              <div className="bg-white border rounded p-3 edit-issue-form-wrapper">
                Loading issue...
              </div>
            ) : (
              <form onSubmit={onSubmit} className="bg-white border rounded p-3">
                <div className="row g-3">
                  <div className="col-12 col-lg-8">
                    <label className="form-label edit-issue-label">
                      Summary
                    </label>
                    <input className="form-control" value={form.summary} onChange={setField("summary")} required />
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label edit-issue-label">
                      Type
                    </label>
                    <select className="form-select" value={form.type} onChange={setField("type")}>
                      <option value="TASK">TASK</option>
                      <option value="BUG">BUG</option>
                      <option value="FEATURE">FEATURE</option>
                    </select>
                  </div>

                  <div className="col-12 col-lg-8">
                    <label className="form-label edit-issue-label">
                      Project
                    </label>
                    <input className="form-control" value={form.projectName} readOnly />
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label edit-issue-label">
                      Priority
                    </label>
                    <select className="form-select" value={form.priority} onChange={setField("priority")}>
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label edit-issue-label">
                      Description
                    </label>
                    <textarea
                      className="form-control"
                      rows={4}
                      value={form.description}
                      onChange={setField("description")}
                      required
                    />
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label edit-issue-label">
                      Assignee
                    </label>
                    <input
                      className="form-control"
                      value={assigneeLoading ? "Loading..." : assigneeDisplayName || "-"}
                      readOnly
                    />
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label edit-issue-label">
                      Tags
                    </label>
                    <input
                      className="form-control"
                      placeholder="#Authentication #UI"
                      value={form.tags}
                      onChange={setField("tags")}
                    />
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label edit-issue-label">
                      Sprint
                    </label>
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      value={form.sprint}
                      onChange={setField("sprint")}
                    />
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label edit-issue-label">
                      Story Point
                    </label>
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      value={form.story_point}
                      onChange={setField("story_point")}
                    />
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label edit-issue-label">
                      Status
                    </label>
                    <select className="form-select" value={form.status} onChange={setField("status")}>
                      <option value="TO_DO">TO_DO</option>
                      <option value="DEVELOPMENT">DEVELOPMENT</option>
                      <option value="TESTING">TESTING</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex justify-content-end mt-4 edit-issue-button-group">
                  <button type="submit" className="btn btn-warning" disabled={saving}>
                    {saving ? "Saving..." : "EDIT"}
                  </button>
                  <button type="button" className="btn btn-outline-warning" onClick={onReset} disabled={saving}>
                    RESET
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


