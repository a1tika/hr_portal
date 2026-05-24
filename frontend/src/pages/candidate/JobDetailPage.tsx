import { useEffect, useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getJob } from "../../api/jobs";
import { applyToJob } from "../../api/applications";
import type { Job } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  formatSalary,
  formatEmploymentType,
  formatDate,
} from "../../utils/format";

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (id) {
      getJob(id)
        .then(setJob)
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applyToJob(id!, coverLetter || undefined);
      toast.success("Application submitted!");
      navigate("/candidate/applications");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  if (!job) {
    return (
      <Layout>
        <div className="text-center py-12 text-gray-500">Job not found.</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-indigo-600 hover:text-indigo-700 mb-4 inline-block"
        >
          &larr; Back to Jobs
        </button>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {job.title}
          </h1>
          <p className="text-gray-500 mb-4">
            {job.department} &middot; {job.location}
          </p>

          <div className="flex flex-wrap gap-3 mb-6">
            <span className="bg-indigo-50 text-indigo-700 text-sm px-3 py-1 rounded-full">
              {formatEmploymentType(job.employment_type)}
            </span>
            <span className="bg-green-50 text-green-700 text-sm px-3 py-1 rounded-full">
              {formatSalary(job.salary_min, job.salary_max)}
            </span>
            <span className="text-sm text-gray-400">
              Posted {formatDate(job.created_at)}
            </span>
          </div>

          <div className="prose prose-sm max-w-none">
            <h3 className="text-lg font-semibold mb-2">Job Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">
              {job.description}
            </p>
          </div>

          {!showApply && (
            <button
              onClick={() => setShowApply(true)}
              className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-md font-medium hover:bg-indigo-700 transition-colors"
            >
              Apply Now
            </button>
          )}
        </div>

        {showApply && (
          <form
            onSubmit={handleApply}
            className="bg-white shadow rounded-lg p-6"
          >
            <h2 className="text-lg font-semibold mb-4">Submit Application</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Letter (optional)
              </label>
              <textarea
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Tell the employer why you're a great fit for this role..."
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={applying}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {applying ? "Submitting..." : "Submit Application"}
              </button>
              <button
                type="button"
                onClick={() => setShowApply(false)}
                className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-md font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}
