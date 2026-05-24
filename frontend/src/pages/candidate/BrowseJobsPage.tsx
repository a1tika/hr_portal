import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../../api/jobs";
import type { Job } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  formatSalary,
  formatEmploymentType,
  formatDate,
} from "../../utils/format";

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (debouncedSearch) params.search = debouncedSearch;
    getJobs(params).then((data) => {
      setJobs(data);
      setLoading(false);
    });
  }, [debouncedSearch]);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Browse Jobs</h1>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, department, or location..."
          className="w-full md:w-96 border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No open positions found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/candidate/jobs/${job.id}`}
              className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-5 block"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {job.title}
              </h3>
              <p className="text-sm text-gray-500 mb-3">
                {job.department} &middot; {job.location}
              </p>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-full">
                  {formatEmploymentType(job.employment_type)}
                </span>
                <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full">
                  {formatSalary(job.salary_min, job.salary_max)}
                </span>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">
                {job.description}
              </p>
              <p className="text-xs text-gray-400 mt-3">
                Posted {formatDate(job.created_at)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
