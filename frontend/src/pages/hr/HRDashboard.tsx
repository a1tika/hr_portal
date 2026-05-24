import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../../api/jobs";
import { getApplications } from "../../api/applications";
import type { Job, Application } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { AppStatusBadge } from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/format";

export default function HRDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getJobs(), getApplications()]).then(([j, a]) => {
      setJobs(j);
      setApplications(a);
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

  const openJobs = jobs.filter((j) => j.status === "open").length;
  const totalApps = applications.length;
  const newApps = applications.filter((a) => a.status === "applied").length;
  const hiredCount = applications.filter((a) => a.status === "hired").length;

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">HR Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <DashCard label="Total Jobs" value={jobs.length} color="indigo" />
        <DashCard label="Open Positions" value={openJobs} color="green" />
        <DashCard label="Total Applications" value={totalApps} color="blue" />
        <DashCard label="New Applications" value={newApps} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Applications</h2>
            <Link
              to="/hr/applicants"
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>
          {applications.length === 0 ? (
            <p className="text-gray-500 text-sm">No applications yet.</p>
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between border-b border-gray-100 pb-3"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {app.candidate_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {app.job_title} &middot; {formatDate(app.applied_at)}
                    </p>
                  </div>
                  <AppStatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Hiring Summary</h2>
          </div>
          <div className="space-y-4">
            <SummaryRow label="Shortlisted" count={applications.filter((a) => a.status === "shortlisted").length} total={totalApps} color="bg-indigo-500" />
            <SummaryRow label="Hired" count={hiredCount} total={totalApps} color="bg-green-500" />
            <SummaryRow label="Rejected" count={applications.filter((a) => a.status === "rejected").length} total={totalApps} color="bg-red-500" />
            <SummaryRow label="Reviewing" count={applications.filter((a) => a.status === "reviewing").length} total={totalApps} color="bg-yellow-500" />
          </div>
        </div>
      </div>
    </Layout>
  );
}

function DashCard({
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

function SummaryRow({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{count}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
