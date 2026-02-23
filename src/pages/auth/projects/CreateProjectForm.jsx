import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";

import SideBar from "../components/common/SideBar";
import { AuthContext } from "../context/AuthContext";
import { retrieveAllUsers } from "../services/userService";
import { createProject, getProjectsByOwnerId } from "../services/projectService";
import { getIssuesByOwnerId } from "../services/issueService";

const PROJECT_NAME_REGEX = /^[A-Za-z0-9\s\-/|.]+$/;

// Get today's date in YYYY-MM-DD format
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const schema = yup.object({
  projectName: yup
    .string()
    .transform((v) => (v == null ? "" : String(v)))
    .test("trim-required", "Project Name is required", (v) => !!v.trim())
    .max(150, "Project Name must be at most 150 characters")
    .matches(PROJECT_NAME_REGEX, "Only letters, numbers, space and - / | . allowed"),
  projectOwnerId: yup.string().required("Project Owner is required"),
  startDate: yup
    .string()
    .required("Project Start Date is required")
    .test("not-empty", "Project Start Date is required", (value) => {
      return value && value.trim().length > 0;
    })
    .test("not-past", "Start Date cannot be in the past", (value) => {
      if (!value) return false;
      return value >= getTodayString();
    }),
  endDate: yup
    .string()
    .required("Project End Date is required")
    .test("not-empty", "Project End Date is required", (value) => {
      return value && value.trim().length > 0;
    })
    .test("not-past", "End Date cannot be in the past", (value) => {
      if (!value) return false;
      return value >= getTodayString();
    })
    .test("after-start", "End Date cannot be before Start Date", function(value) {
      const { startDate } = this.parent;
      if (!value || !startDate) return true;
      return value >= startDate;
    }),
});

function yupToErrorMap(err) {
  const map = {};
  if (!err?.inner?.length) {
    if (err?.path) map[err.path] = err.message;
    return map;
  }
  err.inner.forEach((e) => {
    if (e?.path && !map[e.path]) map[e.path] = e.message;
  });
  return map;
}

export default function CreateProjectForm() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const currentUser = useMemo(() => user ?? {}, [user]);
  const ownerId = String(currentUser?.id ?? currentUser?.userId ?? "");

  const sidebarUser = useMemo(
    () => ({
      name: currentUser?.name ?? currentUser?.fullName ?? currentUser?.username ?? "-",
      email: currentUser?.email ?? "-",
      imageUrl: currentUser?.imageUrl ?? currentUser?.profile ?? "",
    }),
    [currentUser],
  );

  const sidebarLinks = useMemo(
    () => [
      { label: "Project Dashboard", to: "/projectOwner/dashboard", iconText: "H", end: true },
      { label: "Create Project", to: "/projectOwner/createProject", iconText: "+" },
      { label: "Create Issue", to: "/projectOwner/createIssue", iconText: "!" },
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

  const DASHBOARD_PATH = "/projectOwner/dashboard"; // change to "/projectOwner/dashboard" if that's your route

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

  // Fetch owner from API (required by spec), but lock to logged-in owner
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await retrieveAllUsers();
        const users = res?.data ?? [];
        const me =
          users.find((u) => String(u?.id ?? u?.userId ?? "") === String(ownerId)) ?? null;

        if (!alive) return;

        const opt = {
          id: String(me?.id ?? me?.userId ?? ownerId),
          name: me?.name ?? me?.fullName ?? me?.username ?? sidebarUser.name ?? "-",
        };

        setOwnerOption(opt);

        if (ownerRef.current) ownerRef.current.value = opt.id;
        validateNow();
      } catch (error) {
        console.error('Failed to fetch users for owner selection:', error);
        if (!alive) return;
        const opt = { id: ownerId, name: sidebarUser.name };
        setOwnerOption(opt);
        if (ownerRef.current) ownerRef.current.value = opt.id;
        validateNow();
      }
    })();

    return () => {
      alive = false;
    };
  }, [ownerId, sidebarUser.name, validateNow]);

  // Sidebar counts (optional, keeps your UI consistent)
  useEffect(() => {
    if (!ownerId) return;
    let alive = true;

    (async () => {
      const [pRes, iRes] = await Promise.allSettled([
        getProjectsByOwnerId(ownerId),
        getIssuesByOwnerId(ownerId),
      ]);

      if (!alive) return;

      const projects = pRes.status === "fulfilled" ? (pRes.value?.data ?? []) : [];
      const issues = iRes.status === "fulfilled" ? (iRes.value?.data ?? []) : [];

      setCounts({ projects: projects.length, issues: issues.length });
    })();

    return () => {
      alive = false;
    };
  }, [ownerId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setServerError("");

    const v = await validateNow();
    console.log('Validation result:', v);
    
    if (!v.ok) {
      console.log('Validation failed with errors:', errors);
      return;
    }

    // Double-check dates are not empty
    if (!v.values.startDate || !v.values.endDate) {
      setServerError("Please select both start and end dates");
      console.error('Dates are empty:', v.values);
      return;
    }

    setSubmitting(true);
    try {
      // Backend DTO expects: projectName, projectOwnerId, startDate, endDate
      const ownerIdNum = parseInt(v.values.projectOwnerId, 10);
      
      console.log('Owner ID from form:', v.values.projectOwnerId, 'Parsed:', ownerIdNum);
      console.log('Current user:', currentUser);
      
      // Match exact field names from ProjectDTO
      const payload = {
        projectName: v.values.projectName.trim(),
        projectOwnerId: ownerIdNum,  // This is what the backend expects!
        startDate: v.values.startDate,
        endDate: v.values.endDate,
      };

      console.log('Creating project with payload:', payload);
      console.log('Payload types:', {
        projectName: typeof payload.projectName,
        ownerId: typeof payload.ownerId,
        startDate: typeof payload.startDate,
        endDate: typeof payload.endDate,
      });
      const response = await createProject(payload);
      console.log('Project created successfully:', response);
      // Navigate to project owner dashboard (matching the route in App.jsx)
      navigate('/projectownerdashboard', { replace: true, state: { refresh: true } });
    } catch (err) {
      console.error('Project creation error:', err);
      
      let errorMessage = "Create project failed";
      
      if (err?.code === 'ERR_NETWORK' || err?.message?.includes('Network Error')) {
        errorMessage = "Cannot connect to server. Please ensure the backend is running on http://localhost:9999";
      } else if (err?.response?.status === 404) {
        errorMessage = "API endpoint not found. Please ensure the backend server is running correctly.";
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      setServerError(errorMessage);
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

    // Owner is locked to logged-in user (kept as-is)
    if (ownerRef.current) ownerRef.current.value = ownerOption?.id || ownerId;

    validateNow();
  };

  const startDateValue = startRef.current?.value || "";

  return (
    <div className="container-fluid p-0" style={{ paddingTop: "56px", height: "100vh", overflow: "hidden" }}>
      <div className="row g-0" style={{ height: "calc(100vh - 56px)" }}>
        <div className="col-12 col-md-3 col-lg-2" style={{ position: "fixed", top: "56px", left: 0, height: "calc(100vh - 56px)", overflowY: "auto", width: "16.666667%" }}>
          <SideBar user={sidebarUser} counts={counts} links={sidebarLinks} />
        </div>

        <div className="col-12 col-md-9 col-lg-10" style={{ background: "#f5f6f7", marginLeft: "16.666667%", height: "calc(100vh - 56px)", overflowY: "auto" }}>
          <div className="container-fluid py-3">
            <div className="mb-2" style={{ fontWeight: 800, color: "#333" }}>
              Create Project
            </div>

            <div className="bg-white border rounded p-3">
              {serverError ? (
                <div className="alert alert-danger py-2 mb-3" role="alert">
                  {serverError}
                </div>
              ) : null}

              <form onSubmit={handleCreate} noValidate>
                <div className="row g-3">
                  <div className="col-12 col-lg-6">
                    <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                      Project Name
                    </label>
                    <input
                      ref={projectNameRef}
                      type="text"
                      className={`form-control ${errors.projectName ? "is-invalid" : ""}`}
                      maxLength={150}
                      placeholder="Enter project name"
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.projectName ? (
                      <div className="invalid-feedback">{errors.projectName}</div>
                    ) : null}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                      Project Owner
                    </label>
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
                    {errors.projectOwnerId ? (
                      <div className="invalid-feedback">{errors.projectOwnerId}</div>
                    ) : null}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                      Project Start Date
                    </label>
                    <input
                      ref={startRef}
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className={`form-control ${errors.startDate ? "is-invalid" : ""}`}
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.startDate ? (
                      <div className="invalid-feedback">{errors.startDate}</div>
                    ) : null}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                      Project End Date
                    </label>
                    <input
                      ref={endRef}
                      type="date"
                      min={startDateValue || new Date().toISOString().split('T')[0]}
                      className={`form-control ${errors.endDate ? "is-invalid" : ""}`}
                      onChange={validateNow}
                      onBlur={validateNow}
                    />
                    {errors.endDate ? (
                      <div className="invalid-feedback">{errors.endDate}</div>
                    ) : null}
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
                      onClick={handleReset}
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
