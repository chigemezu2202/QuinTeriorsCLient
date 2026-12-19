import type { HttpError } from "@refinedev/core";

export type PageSummary = {
  id: number;
  title: string;
  slug: string;
  is_published: boolean | 0 | 1 | null;
  meta_title: string | null;
  created_at: string;
  updated_at: string;
};

export type SitePage = PageSummary & {
  content: string | null;
  meta_description: string | null;
};

export function pageError(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  const message = error?.response?.data?.error;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "This page could not be found.";
  if (status === 409) return "This slug is already in use. Choose a different slug.";
  if (status === 413) return "This page is too large to save. Shorten the content and try again.";
  if (status === 422) return "Check the highlighted fields and try again.";
  if (status === 501) return "Pages are unavailable on this API server.";
  if (status < 500 && typeof message === "string" && message.trim()) return message;
  return "The server could not complete your request. Please try again.";
}

export function pageErrorNotification(error?: HttpError) {
  return { type: "error" as const, message: pageError(error) };
}
