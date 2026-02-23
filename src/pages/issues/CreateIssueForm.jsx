import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup";
import "./CreateIssueForm.css";
import SideBar from "../../components/common/SideBar";
import { AuthContext } from "../../context/AuthContext";
import { retrieveAllUsers } from "../../services/userService";
import { getProjectsByOwnerId } from "../../services/projectService";
import { createIssue, getIssuesByOwnerId } from "../../services/issueService";
import { IssuePriority, IssueStatus, IssueType } from "../../constants/IssueEnum.js";
import { isPrime, yupToErrorMap, getUserId, getSidebarUser, getErrorMessage, logError } from "../../utils";
import { VALIDATION_PATTERNS, VALIDATION_MESSAGES, FIELD_LIMITS } from "../../constants/validation";
import { ROUTES } from "../../constants/routes";

const schema = yup.object({
  summary: yup
    .string()
    .transform((v) => (v == null ? "" : String(v)))
    .test("trim-required", VALIDATION_MESSAGES.REQUIRED.SUMMARY, (v) => !!v.trim())
    .max(FIELD_LIMITS.SUMMARY, VALIDATION_MESSAGES.LENGTH.SUMMARY_MAX)
    .matches(VALIDATION_PATTERNS.SUMMARY, VALIDATION_MESSAGES.FORMAT.SUMMARY),
  type: yup.string().required(VALIDATION_MESSAGES.REQUIRED.TYPE),
  project: yup.string().required(VALIDATION_MESSAGES.REQUIRED.PROJECT),
  description: yup
    .string()
    .transform((v) => (v == null ? "" : String(v)))
    .max(FIELD_LIMITS.DESCRIPTION, VALIDATION_MESSAGES.LENGTH.DESCRIPTION_MAX),
  priority: yup.string().required(VALIDATION_MESSAGES.REQUIRED.PRIORITY),
  assignee: yup.string().required(VALIDATION_MESSAGES.REQUIRED.ASSIGNEE),
  tags: yup
    .string()
    .transform((v) => (v == null ? "" : String(v)))
    .max(FIELD_LIMITS.TAGS, VALIDATION_MESSAGES.LENGTH.TAGS_MAX),
  story_point: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .nullable()
    .typeError(VALIDATION_MESSAGES.NUMBER.MUST_BE_NUMBER)
    .integer(VALIDATION_MESSAGES.NUMBER.MUST_BE_INTEGER)
    .positive(VALIDATION_MESSAGES.NUMBER.MUST_BE_POSITIVE)
    .test("prime-only", VALIDATION_MESSAGES.NUMBER.MUST_BE_PRIME, (v) => {
      if (v == null) return true;
      return isPrime(v);
    }),
  sprint: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? null : value))
    .nullable()
    .typeError(VALIDATION_MESSAGES.NUMBER.MUST_BE_NUMBER)
    .integer(VALIDATION_MESSAGES.NUMBER.MUST_BE_INTEGER)
    .positive(VALIDATION_MESSAGES.NUMBER.MUST_BE_POSITIVE),
  status: yup.string().required(VALIDATION_MESSAGES.REQUIRED.STATUS),
});

export default function CreateIssueForm() {
  const ctx = useContext(AuthContext);
  const navigate = useNavigate();

  const currentUser = useMemo(
    () =>
      ctx?.user ??
      ctx?.authState?.user ??
      ctx?.authState?.currentUser ??
      ctx?.authState ??
      {},
    [ctx]
  );

  const ownerId = String(getUserId(currentUser) ?? "");
  const sidebarUser = useMemo(() => getSidebarUser(currentUser), [currentUser]);

  const sidebarLinks = useMemo(
    () => [
      { label: "Project Dashboard", to: ROUTES.PROJECT_OWNER_DASHBOARD, iconText: "🏠", end: true },
      { label: "Create Project", to: ROUTES.CREATE_PROJECT, iconText: "H" },
      { label: "Create Issue", to: ROUTES.CREATE_ISSUE, iconText: "+" },
    ],
    [],
  );

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [counts, setCounts] = useState({ projects: 0, issues: 0 });

  const [form, setForm] = useState({
    summary: "",
    type: "",
    project: "",
    description: "",
    priority: "",
    assignee: "",
    tags: "",
    sprint: "",
    story_point: "",
    status: "",
  });

  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const validateSeq = useRef(0);

  const assigneeOptions = useMemo(() => {
    const withRole = users.some((u) => u.role);
    const base = withRole ? users.filter((u) => String(u.role) === "ASSIGNEE") : users;

    return base
      .map((u) => ({
        id: String(u.userId || u.id || ""),
        name: u.name || u.fullName || u.username || "",
      }))
      .filter((u) => u.id && u.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [users]);

  const validateNow = async (nextForm) => {
    const seq = ++validateSeq.current;
    try {
      await schema.validate(nextForm, { abortEarly: false });
      if (seq !== validateSeq.current) return;

      setErrors({});
      setIsValid(true);
    } catch (e) {
      if (seq !== validateSeq.current) return;

      const map = yupToErrorMap(e);
      setErrors(map);
      setIsValid(false);
    }
  };

  const setField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      validateNow(next);
      return next;
    });
  };

  useEffect(() => {
    if (!ownerId) return;

    let alive = true;

    (async () => {
      const [projRes, userRes, ownerIssuesRes] = await Promise.allSettled([
        getProjectsByOwnerId(ownerId),
        retrieveAllUsers(),
        getIssuesByOwnerId(ownerId),
      ]);

      if (!alive) return;

      const projData = projRes.status === "fulfilled" ? projRes.value.data ?? [] : [];
      const userData = userRes.status === "fulfilled" ? userRes.value.data ?? [] : [];
      const ownerIssues = ownerIssuesRes.status === "fulfilled" ? ownerIssuesRes.value.data ?? [] : [];

      setProjects(projData);
      setUsers(userData);

      setCounts({ projects: projData.length, issues: ownerIssues.length });
    })();

    return () => {
      alive = false;
    };
  }, [ownerId]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    try {
      await schema.validate(form, { abortEarly: false });
      setErrors({});
      setIsValid(true);
    } catch (err) {
      setErrors(yupToErrorMap(err));
      setIsValid(false);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        assignee: Number(form.assignee),
        createdBy: Number(ownerId),
        project: Number(form.project),
        summary: form.summary.trim(),
        description: form.description.trim() || "NA",
        priority: form.priority,
        status: form.status,
        type: form.type,
        tags: form.tags.trim() || null,
        sprint: form.sprint ? Number(form.sprint) : null,
        story_point: form.story_point ? Number(form.story_point) : null,
      };

      Object.keys(payload).forEach((k) => {
        if (payload[k] === null) delete payload[k];
      });

      await createIssue(payload);

      navigate(ROUTES.PROJECT_OWNER_DASHBOARD, { replace: true });
    } catch (err) {
      logError('CreateIssueForm', err);
      setServerError(getErrorMessage(err, "Create issue failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const onReset = () => {
    const blank = {
      summary: "",
      type: "",
      project: "",
      description: "",
      priority: "",
      assignee: "",
      tags: "",
      sprint: "",
      story_point: "",
      status: "",
    };
    setForm(blank);
    setErrors({});
    setIsValid(false);
    setServerError("");
    validateNow(blank);
  };

  if (projects.length === 0) {
    return (
      <div className="container-fluid p-0 create-issue-container">
        <div className="row g-0 create-issue-row">
          <div className="col-12 col-md-3 col-lg-2 create-issue-sidebar">
            <SideBar user={sidebarUser} counts={counts} links={sidebarLinks} />
          </div>

          <div className="col-12 col-md-9 col-lg-10 create-issue-content">
            <div className="container-fluid py-3">
              <div className="create-issue-error-container">
                <div className="create-issue-error-title">
                  No Projects Available !
                </div>
                <div className="mt-3">
                  <Link to="/projectOwner/createProject" className="btn btn-warning">
                    Create Project
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const projectOptions = projects.map((p) => ({
    id: String(p.projectId || p.id || ""),
    name: p.projectName || p.name || "Unnamed Project",
  }));

  const typeOptions = [
    { value: IssueType.TASK, label: "Task" },
    { value: IssueType.BUG, label: "Bug" },
    { value: IssueType.FEATURE, label: "Feature" },
  ];

  const priorityOptions = [
    { value: IssuePriority.LOW, label: "Low" },
    { value: IssuePriority.MEDIUM, label: "Medium" },
    { value: IssuePriority.HIGH, label: "High" },
  ];

  const statusOptions = [
    { value: IssueStatus.TO_DO, label: "To Do" },
    { value: IssueStatus.DEVELOPMENT, label: "Development" },
    { value: IssueStatus.TESTING, label: "Testing" },
    { value: IssueStatus.COMPLETED, label: "Completed" },
  ];

  return (
    <div className="container-fluid p-0 create-issue-container">
      <div className="row g-0 create-issue-row">
        <div className="col-12 col-md-3 col-lg-2 create-issue-sidebar">
          <SideBar user={sidebarUser} counts={counts} links={sidebarLinks} />
        </div>

        <div className="col-12 col-md-9 col-lg-10 create-issue-content">
          <div className="container-fluid py-3">
            <div className="mb-2 create-issue-title">
              Create Issue
            </div>

            <div className="bg-white border rounded p-3">
              {serverError ? (
                <div className="alert alert-danger py-2 mb-3" role="alert">
                  {serverError}
                </div>
              ) : null}

              <form onSubmit={onSubmit} noValidate>
                <div className="row g-3">
                  {/* Summary / Type */}
                  <div className="col-12 col-lg-7">
                    <label className="form-label create-issue-label">
                      Summary
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.summary ? "is-invalid" : ""}`}
                      placeholder="Enter summary"
                      value={form.summary}
                      onChange={(e) => setField("summary", e.target.value)}
                      maxLength={150}
                    />
                    {errors.summary  && <div className="invalid-feedback">{errors.summary}</div>}
                  </div>

                  <div className="col-12 col-lg-5">
                    <label className="form-label create-issue-label">
                      Type
                    </label>
                    <select
                      className={`form-select ${errors.type ? "is-invalid" : ""}`}
                      value={form.type}
                      onChange={(e) => setField("type", e.target.value)}
                    >
                      <option value="">Select type</option>
                      {typeOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.type ? <div className="invalid-feedback">{errors.type}</div> : null}
                  </div>

                  {/* Project / Priority */}
                  <div className="col-12 col-lg-7">
                    <label className="form-label create-issue-label">
                      Project
                    </label>
                    <select
                      className={`form-select ${errors.project ? "is-invalid" : ""}`}
                      value={form.project}
                      onChange={(e) => setField("project", e.target.value)}
                    >
                      <option value="">Select project</option>
                      {projectOptions.map((p) => (
                        <option key={p.id || p.name} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {errors.project  && <div className="invalid-feedback">{errors.project}</div>}
                  </div>

                  <div className="col-12 col-lg-5">
                    <label className="form-label create-issue-label">
                      Priority
                    </label>
                    <select
                      className={`form-select ${errors.priority ? "is-invalid" : ""}`}
                      value={form.priority}
                      onChange={(e) => setField("priority", e.target.value)}
                    >
                      <option value="">Select priority</option>
                      {priorityOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.priority  && <div className="invalid-feedback">{errors.priority}</div>}
                  </div>

                  {/* Description (full width) */}
                  <div className="col-12">
                    <label className="form-label create-issue-label">
                      Description (optional)
                    </label>
                    <textarea
                      className={`form-control ${errors.description ? "is-invalid" : ""}`}
                      placeholder="Enter description"
                      value={form.description}
                      onChange={(e) => setField("description", e.target.value)}
                      maxLength={500}
                      rows={3}
                    />
                    {errors.description  && <div className="invalid-feedback">{errors.description}</div>}
                    <div className="create-issue-hint-text">
                      Max 500 characters (blank will be saved as "NA").
                    </div>
                  </div>

                  {/* Assignee / Tags */}
                  <div className="col-12 col-lg-7">
                    <label className="form-label create-issue-label">
                      Assignee
                    </label>
                    <select
                      className={`form-select ${errors.assignee ? "is-invalid" : ""}`}
                      value={form.assignee}
                      onChange={(e) => setField("assignee", e.target.value)}
                    >
                      <option value="">Select assignee</option>
                      {assigneeOptions.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                    {errors.assignee  && <div className="invalid-feedback">{errors.assignee}</div>}
                  </div>

                  <div className="col-12 col-lg-5">
                    <label className="form-label create-issue-label">
                      Tags
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.tags ? "is-invalid" : ""}`}
                      placeholder="Enter tags"
                      value={form.tags}
                      onChange={(e) => setField("tags", e.target.value)}
                      maxLength={100}
                    />
                    {errors.tags ? <div className="invalid-feedback">{errors.tags}</div> : null}
                  </div>

                  {/* Sprint / Story Point */}
                  <div className="col-12 col-lg-7">
                    <label className="form-label create-issue-label">
                      Sprint
                    </label>
                    <input
                      type="number"
                      className={`form-control ${errors.sprint ? "is-invalid" : ""}`}
                      placeholder="Enter sprint"
                      value={form.sprint}
                      onChange={(e) => setField("sprint", e.target.value)}
                      min="1"
                      step="1"
                    />
                    {errors.sprint ? <div className="invalid-feedback">{errors.sprint}</div> : null}
                  </div>

                  <div className="col-12 col-lg-5">
                    <label className="form-label create-issue-label">
                      Story Point (prime numbers only)
                    </label>
                    <input
                      type="number"
                      className={`form-control ${errors.story_point ? "is-invalid" : ""}`}
                      placeholder="Enter story points"
                      value={form.story_point}
                      onChange={(e) => setField("story_point", e.target.value)}
                      min="2"
                      step="1"
                    />
                    {errors.story_point  && <div className="invalid-feedback">{errors.story_point}</div>}
                  </div>

                  {/* Status */}
                  <div className="col-12 col-lg-7">
                    <label className="form-label create-issue-label">
                      Status
                    </label>
                    <select
                      className={`form-select ${errors.status ? "is-invalid" : ""}`}
                      value={form.status}
                      onChange={(e) => setField("status", e.target.value)}
                    >
                      <option value="">Select status</option>
                      {statusOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.status  && <div className="invalid-feedback">{errors.status}</div>}
                  </div>

                  <div className="col-12 d-flex justify-content-center mt-2" style={{ gap: 10 }}>
                    <button
                      type="submit"
                      className="btn btn-warning"
                      disabled={!isValid || submitting}
                      style={{ fontWeight: 800, minWidth: 100 }}
                    >
                      {submitting ? "CREATING..." : "CREATE"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-warning"
                      onClick={onReset}
                      disabled={submitting}
                      style={{ fontWeight: 800, minWidth: 90 }}
                    >
                      RESET
                    </button>
                  </div>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}


