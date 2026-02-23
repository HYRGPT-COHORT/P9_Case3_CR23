import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import "./CreateProjectForm.css";

import SideBar from "../../components/common/SideBar";
import { AuthContext } from "../../context/AuthContext";
import { retrieveAllUsers } from "../../services/userService";
import { createProject, getProjectsByOwnerId } from "../../services/projectService";
import { getIssuesByOwnerId } from "../../services/issueService";
import { getTodayString, yupToErrorMap, getUserId, getSidebarUser, getErrorMessage, logError } from "../../utils";
import { VALIDATION_PATTERNS, VALIDATION_MESSAGES, FIELD_LIMITS } from "../../constants/validation";
import { ROUTES } from "../../constants/routes";

const schema = yup.object({
  projectName: yup
    .string()
    .transform((v) => (v == null ? "" : String(v)))
    .test("trim-required", VALIDATION_MESSAGES.REQUIRED.PROJECT_NAME, (v) => !!v.trim())
    .max(FIELD_LIMITS.PROJECT_NAME, VALIDATION_MESSAGES.LENGTH.PROJECT_NAME_MAX)
    .matches(VALIDATION_PATTERNS.PROJECT_NAME, VALIDATION_MESSAGES.FORMAT.PROJECT_NAME),
  projectOwnerId: yup.string().required(VALIDATION_MESSAGES.REQUIRED.PROJECT_OWNER),
  startDate: yup
    .string()
    .required(VALIDATION_MESSAGES.REQUIRED.START_DATE)
    .test("not-empty", VALIDATION_MESSAGES.REQUIRED.START_DATE, (value) => {
      return value && value.trim().length > 0;
    })
    .test("not-past", VALIDATION_MESSAGES.DATE.NOT_PAST, (value) => {
      if (!value) return false;
      return value >= getTodayString();
    }),
  endDate: yup
    .string()
    .required(VALIDATION_MESSAGES.REQUIRED.END_DATE)
    .test("not-empty", VALIDATION_MESSAGES.REQUIRED.END_DATE, (value) => {
      return value && value.trim().length > 0;
    })
    .test("not-past", VALIDATION_MESSAGES.DATE.NOT_PAST, (value) => {
      if (!value) return false;
      return value >= getTodayString();
    })
    .test("after-start", VALIDATION_MESSAGES.DATE.END_BEFORE_START, function(value) {
      const { startDate } = this.parent;
      if (!value || !startDate) return true;
      return value >= startDate;
    }),
});

export default function CreateProjectForm() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const currentUser = useMemo(() => user ?? {}, [user]);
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

  // Uncontrolled refs
  const projectNameRef = useRef(null);
  const ownerRef = useRef(null);
  const startRef = useRef(null);
  const endRef = useRef(null);

  const [counts, setCounts] = useState({ projects: 0, issues: 0 });
  const [ownerOption, setOwnerOption] = useState({ id: ownerId, name: sidebarUser.name });
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const DASHBOARD_PATH = ROUTES.PROJECT_OWNER_DASHBOARD;

  const readValues = () => ({
    projectName: projectNameRef.current?.value ?? "",
    projectOwnerId: ownerRef.current?.value ?? "",
    startDate: startRef.current?.value ?? "",
    endDate: endRef.current?.value ?? "",
  });

  const validateNow = useCallback(async () => {
    const values = readValues();
    try {
      await schema.validate(values, { abortEarly: false });
      setErrors({});
      setIsValid(true);
      return { ok: true, values };
    } catch (e) {
      const map = yupToErrorMap(e);
      setErrors(map);
      setIsValid(false);
      return { ok: false, values };
    }
  }, []);

  // Fetch owner from API and sidebar counts
  useEffect(() => {
    if (!ownerId) return;
    let alive = true;

    (async () => {
      try {
        const [userRes, projectRes, issueRes] = await Promise.allSettled([
          retrieveAllUsers(),
          getProjectsByOwnerId(ownerId),
          getIssuesByOwnerId(ownerId),
        ]);

        if (!alive) return;

        const users = userRes.status === "fulfilled" ? userRes.value?.data ?? [] : [];
        const me = users.find((u) => String(u?.id ?? u?.userId ?? "") === String(ownerId));
        const opt = {
          id: String(me?.id ?? me?.userId ?? ownerId),
          name: me?.name ?? sidebarUser.name ?? "-",
        };
        setOwnerOption(opt);
        if (ownerRef.current) ownerRef.current.value = opt.id;

        const projects = projectRes.status === "fulfilled" ? projectRes.value?.data ?? [] : [];
        const issues = issueRes.status === "fulfilled" ? issueRes.value?.data ?? [] : [];
        setCounts({ projects: projects.length, issues: issues.length });

        validateNow();
      } catch {
        if (!alive) return;
        const opt = { id: ownerId, name: sidebarUser.name };
        setOwnerOption(opt);
        if (ownerRef.current) ownerRef.current.value = opt.id;
        validateNow();
      }
    })();

    return () => { alive = false; };
  }, [ownerId, sidebarUser.name, validateNow]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setServerError("");

    const validate = await validateNow();
    
    if (!validate.ok) {
      return;
    }

    if (!validate.values.startDate || !validate.values.endDate) {
      setServerError("Please select both start and end dates");
      return;
    }

    setSubmitting(true);
    try {
      const ownerIdNum = parseInt(validate.values.projectOwnerId, 10);
      
      const payload = {
        projectName: validate.values.projectName.trim(),
        projectOwnerId: ownerIdNum, 
        startDate: validate.values.startDate,
        endDate: validate.values.endDate,
      };

      // eslint-disable-next-line no-unused-vars
      const response = await createProject(payload);
      
      navigate(ROUTES.PROJECT_OWNER_DASHBOARD, { replace: true, state: { refresh: true } });
    } catch (err) {
      logError('CreateProjectForm', err);
      setServerError(getErrorMessage(err, "Create project failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setServerError("");
    setErrors({});
    setIsValid(false);

    if (projectNameRef.current) projectNameRef.current.value = "";
    if (startRef.current) startRef.current.value = "";
    if (endRef.current) endRef.current.value = "";
    if (ownerRef.current) ownerRef.current.value = ownerOption?.id || ownerId;

    validateNow();
  };

  const startDateValue = startRef.current?.value || "";

  return (
    <div className="container-fluid p-0 create-project-container">
      <div className="row g-0 create-project-row">
        <div className="col-12 col-md-3 col-lg-2 create-project-sidebar">
          <SideBar user={sidebarUser} counts={counts} links={sidebarLinks} />
        </div>

        <div className="col-12 col-md-9 col-lg-10 create-project-content">
          <div className="container-fluid py-3">
            <div className="mb-2 create-project-title">
              Create Project
            </div>

            <div className="create-project-form-container">
              {serverError && <div className="alert alert-danger py-2 mb-3">{serverError}</div>}

              <form onSubmit={handleCreate} noValidate>
                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <label className="form-label create-project-label">Project Name</label>
                    <input
                      ref={projectNameRef}
                      type="text"
                      className={`form-control ${errors.projectName ? "is-invalid" : ""}`}
                      maxLength={150}
                      placeholder="Enter project name"
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.projectName && <div className="invalid-feedback">{errors.projectName}</div>}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label create-project-label">Project Owner</label>
                    <select
                      ref={ownerRef}
                      className={`form-select ${errors.projectOwnerId ? "is-invalid" : ""}`}
                      onChange={validateNow}
                      onBlur={validateNow}
                      disabled
                    >
                      <option value={ownerOption?.id || ownerId}>
                        {ownerOption?.name || sidebarUser.name || "-"}
                      </option>
                    </select>
                    {errors.projectOwnerId && <div className="invalid-feedback">{errors.projectOwnerId}</div>}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label create-project-label">Project Start Date</label>
                    <input
                      ref={startRef}
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className={`form-control ${errors.startDate ? "is-invalid" : ""}`}
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.startDate && <div className="invalid-feedback">{errors.startDate}</div>}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label create-project-label">Project End Date</label>
                    <input
                      ref={endRef}
                      type="date"
                      min={startDateValue || new Date().toISOString().split('T')[0]}
                      className={`form-control ${errors.endDate ? "is-invalid" : ""}`}
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.endDate && <div className="invalid-feedback">{errors.endDate}</div>}
                  </div>

                  <div className="col-12 d-flex justify-content-center mt-2 create-project-buttons">
                    <button type="submit" className="btn btn-warning create-project-btn" disabled={!isValid || submitting}>
                      {submitting ? "CREATING..." : "CREATE"}
                    </button>
                    <button type="button" className="btn btn-outline-warning create-project-reset-btn" onClick={handleReset} disabled={submitting}>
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
