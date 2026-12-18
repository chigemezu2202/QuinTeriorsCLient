import type { HttpError } from "@refinedev/core";

export type Testimonial = {
  id: number;
  name: string | null;
  message: string | null;
  rating: number | null;
  is_featured: boolean | 0 | 1;
  created_at: string;
  updated_at?: string | null;
};

export function testimonialError(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  const message = error?.response?.data?.error;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "This testimonial could not be found.";
  if (status === 422) return "Check the highlighted fields and try again.";
  if (status === 501) return "Testimonials are unavailable on this API server.";
  if (status < 500 && typeof message === "string" && message.trim()) return message;
  return "The server could not complete your request. Please try again.";
}

export function testimonialErrorNotification(error?: HttpError) {
  return { type: "error" as const, message: testimonialError(error) };
}
