import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getApplications,
  updateApplicationStatus,
} from "../../api/applications";
import type { Application, ApplicationStatus } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { AppStatusBadge } from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/format";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "applied",
  "reviewing",
  "shortlisted",
  "rejected",
  "hired",
];

export default function ApplicantsPage() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchApps = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (jobId) params.job_id = jobId;
    if (statusFilter) params.status = statusFilter;
    const data = await getApplications(params);
    setApplications(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, [jobId, statusFilter]);

  const handleStatusChange = async (
    appId: string,
    newStatus: ApplicationStatus
  ) => {
    try {
      await updateApplicationStatus(appId, newStatus);
      toast.success("Status updated");
      fetchApps();
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {jobId ? "Job Applicants" : "All Applicants"}
      </h1>

      <div className="mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No applications found.
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Candidate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Job
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Applied
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Update Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {app.candidate_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {app.candidate_email}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {app.job_title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(app.applied_at)}
                  </td>
                  <td className="px-6 py-4">
                    <AppStatusBadge status={app.status} />
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleStatusChange(
                          app.id,
                          e.target.value as ApplicationStatus
                        )
                      }
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {applications.some((a) => a.cover_letter) && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Cover Letters</h2>
          <div className="space-y-4">
            {applications
              .filter((a) => a.cover_letter)
              .map((app) => (
                <div key={app.id} className="bg-white shadow rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {app.candidate_name} — {app.job_title}
                    </span>
                    <AppStatusBadge status={app.status} />
                  </div>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">
                    {app.cover_letter}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}
    </Layout>
  );
}
