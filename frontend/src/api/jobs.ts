import api from "./client";
import type { Job, JobCreate } from "../types";

export async function getJobs(params?: {
  status?: string;
  search?: string;
}): Promise<Job[]> {
  const { data } = await api.get<Job[]>("/jobs", { params });
  return data;
}

export async function getJob(id: string): Promise<Job> {
  const { data } = await api.get<Job>(`/jobs/${id}`);
  return data;
}

export async function createJob(job: JobCreate): Promise<Job> {
  const { data } = await api.post<Job>("/jobs", job);
  return data;
}

export async function updateJob(
  id: string,
  job: Partial<JobCreate>
): Promise<Job> {
  const { data } = await api.put<Job>(`/jobs/${id}`, job);
  return data;
}

export async function deleteJob(id: string): Promise<void> {
  await api.delete(`/jobs/${id}`);
}
