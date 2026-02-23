import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUser } from "../../services/userService";
import { getErrorMessage, logError } from "../../utils";
import { ROUTES } from "../../constants/routes";

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",       
    email: "",
    password: "",
    profile: "",
    role: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name?.trim(),
        email: formData.email,
        password: formData.password,
        profile: formData.profile,
        role: formData.role,
      };

      await createUser(payload);
      alert("Registration successful. Please login.");
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      logError('RegisterForm', err);
      alert(getErrorMessage(err, "Registration failed"));
    }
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
        <div className="col-md-5">
          <div className="card" style={{ border: "1px solid #ddd", borderRadius: "8px" }}>
            <div className="card-body" style={{ padding: "40px 30px" }}>
              <h3 className="text-center mb-4">Sign Up</h3>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Your name</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"                
                    value={formData.name}
                    onChange={handleChange}
                    required
                    style={{ padding: "10px", fontSize: "14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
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
                    value={formData.password}
                    onChange={handleChange}
                    required
                    style={{ padding: "10px", fontSize: "14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Profile</label>
                  <input
                    type="url"
                    className="form-control"
                    name="profile"
                    value={formData.profile}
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
                    value={formData.role}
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
                  Sign Up
                </button>
              </form>

              <div className="text-center mt-3">
                <small>
                  Already have an account?{" "}
                  <Link to="/login" style={{ color: "#007185" }}>
                    Login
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
