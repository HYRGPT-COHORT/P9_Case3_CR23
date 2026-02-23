import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { ROUTES } from "../../constants/routes";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

  const { validateAndLoginUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "email") setEmail(value);
    else if (name === "password") setPassword(value);
    else if (name === "role") setRole(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await validateAndLoginUser({ email, password, role });

    if (!result.ok) {
      alert(result.message || "Login failed");
      return;
    }

    const userRole = result.user?.role;
    if (userRole === "PROJECT_OWNER") navigate(ROUTES.PROJECT_OWNER_DASHBOARD, { replace: true });
    else if (userRole === "ASSIGNEE") navigate(ROUTES.ASSIGNEE_DASHBOARD, { replace: true });
    else alert("Unknown role returned by server");
  };

  return (
    <div className="mt-2">
      <span
        className="mt-2 d-block text-center"
        style={{
          backgroundColor: "#ff9f00",
          color: "white",
          border: "none",
          padding: "12px",
          fontSize: "14px",
          borderRadius: "4px",
        }}
      >
        Issue Tracking System
      </span>

      <div className="row justify-content-center">
        <div className="col-md-4">
          <div className="card" style={{ border: "1px solid #ddd", borderRadius: "8px" }}>
            <div className="card-body" style={{ padding: "40px 30px" }}>
              <h3 className="text-center mb-4">Login</h3>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={email}
                    onChange={handleChange}
                    required
                    style={{ padding: "10px", fontSize: "14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    value={password}
                    onChange={handleChange}
                    required
                    style={{ padding: "10px", fontSize: "14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    name="role"
                    value={role}
                    onChange={handleChange}
                    required
                    style={{ padding: "10px", fontSize: "14px" }}
                  >
                    <option value="">Select your role</option>
                    <option value="PROJECT_OWNER">Project Owner</option>
                    <option value="ASSIGNEE">Assignee</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn w-100"
                  style={{
                    backgroundColor: "#ff9f00",
                    color: "white",
                    border: "none",
                    padding: "12px",
                    fontSize: "14px",
                    borderRadius: "4px",
                  }}
                >
                  Login
                </button>
              </form>

              <div className="text-center mt-3">
                <small>
                  Don't have an account?{" "}
                  <Link to="/signup" style={{ color: "#007185" }}>
                    Sign Up
                  </Link>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
