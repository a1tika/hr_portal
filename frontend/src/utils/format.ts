import type { ApplicationStatus, EmploymentType, JobStatus } from "../types";

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return "Not specified";
  const fmt = (n: number) =>
    "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export function formatEmploymentType(type: EmploymentType): string {
  const map: Record<EmploymentType, string> = {
    full_time: "Full Time",
    part_time: "Part Time",
    contract: "Contract",
    internship: "Internship",
  };
  return map[type];
}

export function formatJobStatus(status: JobStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatApplicationStatus(status: ApplicationStatus): string {
  const map: Record<ApplicationStatus, string> = {
    applied: "Applied",
    reviewing: "Reviewing",
    shortlisted: "Shortlisted",
    rejected: "Rejected",
    hired: "Hired",
  };
  return map[status];
}

export function statusColor(status: ApplicationStatus): string {
  const map: Record<ApplicationStatus, string> = {
    applied: "bg-blue-100 text-blue-800",
    reviewing: "bg-yellow-100 text-yellow-800",
    shortlisted: "bg-indigo-100 text-indigo-800",
    rejected: "bg-red-100 text-red-800",
    hired: "bg-green-100 text-green-800",
  };
  return map[status];
}

export function jobStatusColor(status: JobStatus): string {
  const map: Record<JobStatus, string> = {
    open: "bg-green-100 text-green-800",
    closed: "bg-red-100 text-red-800",
    draft: "bg-gray-100 text-gray-800",
  };
  return map[status];
}
