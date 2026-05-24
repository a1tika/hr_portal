import api from "./client";

export interface MailRecipient {
  email: string;
  full_name: string;
}

export interface MailSendRequest {
  subject: string;
  body: string;
  recipient_filter: "all_candidates" | "job_applicants" | "by_status";
  job_id?: string;
  application_status?: string;
}

export interface MailSendResponse {
  id: string;
  subject: string;
  body: string;
  recipient_count: number;
  recipient_filter: string;
  recipients: MailRecipient[];
  sent_at: string;
}

export interface MailLog {
  id: string;
  subject: string;
  body: string;
  recipient_count: number;
  recipient_filter: string;
  job_id: string | null;
  job_title: string | null;
  sent_by: string;
  sender_name: string | null;
  sent_at: string;
}

export async function sendMassMail(
  data: MailSendRequest
): Promise<MailSendResponse> {
  const { data: resp } = await api.post<MailSendResponse>("/mails", data);
  return resp;
}

export async function getMailLogs(): Promise<MailLog[]> {
  const { data } = await api.get<MailLog[]>("/mails");
  return data;
}
