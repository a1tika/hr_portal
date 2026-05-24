export type UserRole = "hr" | "candidate";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export type EmploymentType = "full_time" | "part_time" | "contract" | "internship";
export type JobStatus = "open" | "closed" | "draft";

export interface Job {
  id: string;
  title: string;
  description: string;
  department: string;
  location: string;
  employment_type: EmploymentType;
  salary_min: number | null;
  salary_max: number | null;
  status: JobStatus;
  created_by: string;
  creator_name: string | null;
  application_count: number | null;
  created_at: string;
  updated_at: string;
}

export interface JobCreate {
  title: string;
  description: string;
  department: string;
  location: string;
  employment_type: EmploymentType;
  salary_min?: number | null;
  salary_max?: number | null;
  status?: JobStatus;
}

export type ApplicationStatus =
  | "applied"
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "hired";

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  resume_url: string | null;
  cover_letter: string | null;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
  job_title: string | null;
  job_department: string | null;
  job_location: string | null;
  candidate_name: string | null;
  candidate_email: string | null;
}
