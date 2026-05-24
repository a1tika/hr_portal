import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { getJobs } from "../../api/jobs";
import {
  sendMassMail,
  getMailLogs,
  type MailSendRequest,
  type MailLog,
  type MailSendResponse,
} from "../../api/mails";
import type { Job } from "../../types";
import Layout from "../../components/common/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatDate } from "../../utils/format";

type RecipientFilter = "all_candidates" | "job_applicants" | "by_status";

const STATUS_OPTIONS = [
  "applied",
  "reviewing",
  "shortlisted",
  "rejected",
  "hired",
];

export default function MassMailPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipientFilter, setRecipientFilter] =
    useState<RecipientFilter>("all_candidates");
  const [jobId, setJobId] = useState("");
  const [appStatus, setAppStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState<MailSendResponse | null>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [mailLogs, setMailLogs] = useState<MailLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getJobs(), getMailLogs()]).then(([j, logs]) => {
      setJobs(j);
      setMailLogs(logs);
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setLastSent(null);

    try {
      const payload: MailSendRequest = {
        subject,
        body,
        recipient_filter: recipientFilter,
      };
      if (
        (recipientFilter === "job_applicants" ||
          recipientFilter === "by_status") &&
        jobId
      ) {
        payload.job_id = jobId;
      }
      if (recipientFilter === "by_status" && appStatus) {
        payload.application_status = appStatus;
      }

      const result = await sendMassMail(payload);
      setLastSent(result);
      toast.success(`Email sent to ${result.recipient_count} recipient(s)`);

      setSubject("");
      setBody("");

      const logs = await getMailLogs();
      setMailLogs(logs);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to send emails");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Mass Mailing
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="bg-white shadow rounded-lg p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold">Compose Email</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Recipients
              </label>
              <select
                value={recipientFilter}
                onChange={(e) =>
                  setRecipientFilter(e.target.value as RecipientFilter)
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all_candidates">All Candidates</option>
                <option value="job_applicants">
                  Applicants of a Specific Job
                </option>
                <option value="by_status">
                  Candidates by Application Status
                </option>
              </select>
            </div>

            {(recipientFilter === "job_applicants" ||
              recipientFilter === "by_status") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Job
                </label>
                <select
                  value={jobId}
                  onChange={(e) => setJobId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select a job --</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} ({job.department})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {recipientFilter === "by_status" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application Status
                </label>
                <select
                  value={appStatus}
                  onChange={(e) => setAppStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select status --</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Update on your application"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Body *
              </label>
              <textarea
                required
                rows={8}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Compose your email here..."
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {sending ? "Sending..." : "Send Email"}
            </button>
          </form>

          {lastSent && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-5 mt-6">
              <h3 className="font-semibold text-green-800 mb-2">
                Email Sent Successfully
              </h3>
              <p className="text-sm text-green-700 mb-3">
                Sent to {lastSent.recipient_count} recipient(s):
              </p>
              <div className="space-y-1">
                {lastSent.recipients.map((r) => (
                  <div
                    key={r.email}
                    className="text-sm text-green-600 flex items-center gap-2"
                  >
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    {r.full_name} ({r.email})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Mail History</h2>
            {mailLogs.length === 0 ? (
              <p className="text-sm text-gray-500">No emails sent yet.</p>
            ) : (
              <div className="space-y-4">
                {mailLogs.map((log) => (
                  <div
                    key={log.id}
                    className="border-b border-gray-100 pb-3 last:border-0"
                  >
                    <p className="font-medium text-sm text-gray-900">
                      {log.subject}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {log.recipient_count} recipient(s) &middot;{" "}
                      {formatDate(log.sent_at)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Filter: {log.recipient_filter.replace("_", " ")}
                      {log.job_title && ` — ${log.job_title}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
