import type { HttpError } from "@refinedev/core";

export const statuses = ["new", "contacted", "closed"] as const;
export type LeadStatus = (typeof statuses)[number];

export type Lead = {
  id: string | number;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  service_id?: string | number | null;
  service?: { id: string | number; name?: string | null };
  service_name?: string | null;
  status: LeadStatus;
  created_at: string;
  updated_at?: string | null;
  deleted_at?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
};

export function serviceId(lead?: Lead) {
  return String(lead?.service_id ?? lead?.service?.id ?? "");
}

export function serviceName(lead: Lead, names: Map<string, string>) {
  return lead.service?.name || lead.service_name || names.get(serviceId(lead));
}

export function leadErrorMessage(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  const message = error?.response?.data?.error;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 422) return "Check the highlighted fields and try again.";
  if (status < 500 && typeof message === "string" && message.trim()) return message;
  if (status === 429) return "Too many requests. Please try again later.";
  return "The server could not complete your request. Please try again.";
}

export function leadErrorNotification(error?: HttpError) {
  return { type: "error" as const, message: leadErrorMessage(error) };
}
