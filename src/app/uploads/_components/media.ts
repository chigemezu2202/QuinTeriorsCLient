import type { HttpError } from "@refinedev/core";

export type MediaFile = {
  id: number;
  file_name: string | null;
  file_url: string | null;
  file_type: string | null;
  uploaded_by: number | null;
  uploader_email: string | null;
  created_at: string;
  updated_at: string;
};

export function fileType(type: string | null) {
  return type?.replace(/^image\//i, "").toUpperCase() || "Unknown";
}

export function previewItem(file: MediaFile) {
  return {
    id: file.id,
    title: file.file_name || "Untitled file",
    image_url: file.file_url,
    category: fileType(file.file_type),
  };
}

export function uploader(file: MediaFile) {
  return file.uploader_email || (file.uploaded_by ? `Admin #${file.uploaded_by}` : "Unknown");
}

export function mediaError(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  const message = error?.response?.data?.error;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "This file is no longer in the media library.";
  if (status === 413) return "Choose an image up to 5 MB.";
  if (status === 422) return "Check the file name and keep the original extension.";
  if (status === 501) return "The media library is unavailable on this API server.";
  if (status < 500 && typeof message === "string" && message.trim()) return message;
  return "The server could not complete your request. Please try again.";
}

export function mediaErrorNotification(error?: HttpError) {
  return { type: "error" as const, message: mediaError(error) };
}
