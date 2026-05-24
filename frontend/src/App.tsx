import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import HRDashboard from "./pages/hr/HRDashboard";
import JobListPage from "./pages/hr/JobListPage";
import JobFormPage from "./pages/hr/JobFormPage";
import ApplicantsPage from "./pages/hr/ApplicantsPage";
import MassMailPage from "./pages/hr/MassMailPage";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import BrowseJobsPage from "./pages/candidate/BrowseJobsPage";
import JobDetailPage from "./pages/candidate/JobDetailPage";
import MyApplicationsPage from "./pages/candidate/MyApplicationsPage";

export default function App() {
  const { isAuthenticated, user } = useAuth();

  const homeRedirect = () => {
    if (!isAuthenticated) return "/login";
    return user?.role === "hr" ? "/hr/dashboard" : "/candidate/dashboard";
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* HR Routes */}
      <Route
        path="/hr/dashboard"
        element={
          <ProtectedRoute role="hr">
            <HRDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/jobs"
        element={
          <ProtectedRoute role="hr">
            <JobListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/jobs/new"
        element={
          <ProtectedRoute role="hr">
            <JobFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/jobs/:id/edit"
        element={
          <ProtectedRoute role="hr">
            <JobFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/jobs/:jobId/applicants"
        element={
          <ProtectedRoute role="hr">
            <ApplicantsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hr/applicants"
        element={
          <ProtectedRoute role="hr">
            <ApplicantsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/hr/mass-mail"
        element={
          <ProtectedRoute role="hr">
            <MassMailPage />
          </ProtectedRoute>
        }
      />

      {/* Candidate Routes */}
      <Route
        path="/candidate/dashboard"
        element={
          <ProtectedRoute role="candidate">
            <CandidateDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/jobs"
        element={
          <ProtectedRoute role="candidate">
            <BrowseJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/jobs/:id"
        element={
          <ProtectedRoute role="candidate">
            <JobDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/applications"
        element={
          <ProtectedRoute role="candidate">
            <MyApplicationsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={homeRedirect()} replace />} />
    </Routes>
  );
}
