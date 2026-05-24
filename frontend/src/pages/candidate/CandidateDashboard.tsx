import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApplications } from "../../api/applications";
import type { Application } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { AppStatusBadge } from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/format";

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getApplications().then((data) => {
      setApplications(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  const applied = applications.filter((a) => a.status === "applied").length;
  const reviewing = applications.filter((a) => a.status === "reviewing").length;
  const shortlisted = applications.filter(
    (a) => a.status === "shortlisted"
  ).length;
  const hired = applications.filter((a) => a.status === "hired").length;

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Candidate Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Applications" value={applications.length} color="indigo" />
        <StatCard label="Under Review" value={reviewing} color="yellow" />
        <StatCard label="Shortlisted" value={shortlisted} color="blue" />
        <StatCard label="Hired" value={hired} color="green" />
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Applications</h2>
          <Link
            to="/candidate/applications"
            className="text-sm text-indigo-600 hover:text-indigo-700"
          >
            View all
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">
              You haven't applied to any jobs yet.
            </p>
            <Link
              to="/candidate/jobs"
              className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between border-b border-gray-100 pb-3"
              >
                <div>
                  <p className="font-medium text-sm">{app.job_title}</p>
                  <p className="text-xs text-gray-500">
                    {app.job_department} &middot; {app.job_location} &middot;{" "}
                    {formatDate(app.applied_at)}
                  </p>
                </div>
                <AppStatusBadge status={app.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const bgMap: Record<string, string> = {
    indigo: "bg-indigo-50 border-indigo-200",
    green: "bg-green-50 border-green-200",
    blue: "bg-blue-50 border-blue-200",
    yellow: "bg-yellow-50 border-yellow-200",
  };
  const textMap: Record<string, string> = {
    indigo: "text-indigo-700",
    green: "text-green-700",
    blue: "text-blue-700",
    yellow: "text-yellow-700",
  };
  return (
    <div className={`rounded-lg border p-5 ${bgMap[color]}`}>
      <p className="text-sm text-gray-600">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${textMap[color]}`}>{value}</p>
    </div>
  );
}
