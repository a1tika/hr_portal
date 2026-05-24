import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { ReactNode } from "react";

const HR_NAV = [
  { label: "Dashboard", path: "/hr/dashboard" },
  { label: "Jobs", path: "/hr/jobs" },
  { label: "Create Job", path: "/hr/jobs/new" },
  { label: "Applicants", path: "/hr/applicants" },
  { label: "Mass Mail", path: "/hr/mass-mail" },
];

const CANDIDATE_NAV = [
  { label: "Dashboard", path: "/candidate/dashboard" },
  { label: "Browse Jobs", path: "/candidate/jobs" },
  { label: "My Applications", path: "/candidate/applications" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = user?.role === "hr" ? HR_NAV : CANDIDATE_NAV;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-indigo-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-xl font-bold tracking-tight">
              Job Portal
            </Link>
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? "bg-indigo-800 text-white"
                      : "text-indigo-100 hover:bg-indigo-600"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-4">
              <span className="text-sm text-indigo-200">
                {user?.full_name}{" "}
                <span className="text-xs bg-indigo-800 px-2 py-0.5 rounded-full uppercase">
                  {user?.role}
                </span>
              </span>
              <button
                onClick={handleLogout}
                className="text-sm bg-indigo-800 hover:bg-indigo-900 px-3 py-1.5 rounded-md transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
