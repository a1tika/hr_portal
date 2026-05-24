import { useEffect, useState } from "react";
import { getApplications } from "../../api/applications";
import type { Application } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { AppStatusBadge } from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/format";

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    getApplications(params).then((data) => {
      setApplications(data);
      setLoading(false);
    });
  }, [statusFilter]);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        My Applications
      </h1>

      <div className="mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="reviewing">Reviewing</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
          <option value="hired">Hired</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No applications found.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white shadow rounded-lg p-5 flex items-start justify-between"
            >
              <div>
                <h3 className="font-semibold text-gray-900">
                  {app.job_title}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {app.job_department} &middot; {app.job_location}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Applied {formatDate(app.applied_at)}
                </p>
                {app.cover_letter && (
                  <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                    {app.cover_letter}
                  </p>
                )}
              </div>
              <div className="ml-4 flex-shrink-0">
                <AppStatusBadge status={app.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
