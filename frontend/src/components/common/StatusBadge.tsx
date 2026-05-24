import type { ApplicationStatus, JobStatus } from "../../types";
import {
  formatApplicationStatus,
  formatJobStatus,
  statusColor,
  jobStatusColor,
} from "../../utils/format";

export function AppStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(status)}`}
    >
      {formatApplicationStatus(status)}
    </span>
  );
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${jobStatusColor(status)}`}
    >
      {formatJobStatus(status)}
    </span>
  );
}
