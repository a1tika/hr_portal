import api from "./client";
import type { Application, ApplicationStatus } from "../types";

export async function getApplications(params?: {
  job_id?: string;
  status?: string;
}): Promise<Application[]> {
  const { data } = await api.get<Application[]>("/applications", { params });
  return data;
}

export async function getApplication(id: string): Promise<Application> {
  const { data } = await api.get<Application>(`/applications/${id}`);
  return data;
}

export async function applyToJob(
  job_id: string,
  cover_letter?: string
): Promise<Application> {
  const { data } = await api.post<Application>("/applications", {
    job_id,
    cover_letter,
  });
  return data;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<Application> {
  const { data } = await api.patch<Application>(`/applications/${id}/status`, {
    status,
  });
  return data;
}
