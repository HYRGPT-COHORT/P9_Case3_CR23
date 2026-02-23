import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

export default function LogoutButton() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <button
      type="button"
      className="btn btn-outline-warning w-100 d-flex align-items-center justify-content-center"
      onClick={handleLogout}
      style={{ borderWidth: 2, fontWeight: 600 }}
    >
      Logout
    </button>
  );
}
