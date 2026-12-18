import type { HttpError } from "@refinedev/core";

export type Service = {
  id: string | number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  is_featured: boolean | 0 | 1;
  created_at?: string;
  updated_at?: string;
};

export function isFeatured(value: Service["is_featured"]) {
  return value === true || Number(value) === 1;
}

export function imageAddress(value?: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    // Incomplete URLs should not trigger requests while editing.
  }
}

export function serviceErrorMessage(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  const message = error?.response?.data?.error;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 501) return "This feature is unavailable on the current API server.";
  if (status === 422) return "Check the highlighted fields and try again.";
  if (status < 500 && typeof message === "string" && message.trim()) return message;
  if (status === 404) return "This service could not be found.";
  return "The server could not complete your request. Please try again.";
}

export function serviceErrorNotification(error?: HttpError) {
  return { type: "error" as const, message: serviceErrorMessage(error) };
}
