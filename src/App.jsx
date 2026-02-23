import React, { useContext } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { SearchProvider } from "./context/SearchContext";
import { ROUTES } from "./constants/routes";
import Navbar from "./components/common/Navbar";
import LoginForm from "./pages/auth/LoginForm";
import RegisterForm from "./pages/auth/RegisterForm";
import ProjectOwnerDashboard from "./pages/dashboard/ProjectOwnerDashboard";
import AssigneeDashboard from "./pages/dashboard/AssigneeDashboard";
import CreateProjectForm from "./pages/projects/CreateProjectForm";
import CreateIssueForm from "./pages/issues/CreateIssueForm";
import IssueDetails from "./components/common/IssueDetails";
import EditIssueForm from "./pages/issues/EditIssueForm";
import UpdateIssue from "./pages/issues/UpdateIssue";
import Error from "./components/common/Error";

function ProtectedRoute({ children }) {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function Shell() {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const hideOn = ["/", "/login", "/signup"];
  const showNavbar = !!user && !hideOn.includes(location.pathname);

  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {showNavbar && <Navbar />}

      <div style={{ flex: 1 }}>
        <Routes>
          <Route path={ROUTES.HOME} element={<LoginForm />} />
          <Route path={ROUTES.LOGIN} element={<LoginForm />} />
          <Route path={ROUTES.SIGNUP} element={<RegisterForm />} />

          <Route
            path={ROUTES.ASSIGNEE_DASHBOARD}
            element={
              <ProtectedRoute>
                <AssigneeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROJECT_OWNER_DASHBOARD}
            element={
              <ProtectedRoute>
                <ProjectOwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.CREATE_ISSUE}
            element={
              <ProtectedRoute>
                <CreateIssueForm />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.CREATE_PROJECT}
            element={
              <ProtectedRoute>
                <CreateProjectForm />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ISSUE_DETAILS}
            element={
              <ProtectedRoute>
                <IssueDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.EDIT_ISSUE}
            element={
              <ProtectedRoute>
                <EditIssueForm />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.UPDATE_ISSUE}
            element={
              <ProtectedRoute>
                <UpdateIssue />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Error />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SearchProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </SearchProvider>
    </AuthProvider>
  );
}
