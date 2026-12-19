import { useOne, type HttpError } from "@refinedev/core";

export type Role = "editor" | "super_admin";

export type AdminProfile = {
  id: number;
  email: string;
  role: Role;
  verification_required: boolean | number;
  email_verified_at: string | null;
  full_name?: string | null;
  phone?: string | null;
  photo?: string | null;
};

export type Administrator = AdminProfile & {
  created_at: string;
  last_login: string | null;
};

// Roles can change during a session. Read the current role from the API.
export function useCurrentAdmin() {
  return useOne<Administrator>({
    resource: "auth",
    id: "me",
    queryOptions: { retry: false, refetchOnMount: "always" },
    errorNotification: false,
  });
}

export function roleLabel(role: Role) {
  return role === "super_admin" ? "Super admin" : "Editor";
}

export function adminError(error?: HttpError) {
  const status = error?.response?.status ?? error?.statusCode;
  if (!status) return "Could not reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "This administrator could not be found.";
  if (status === 409) return "An administrator with this email already exists.";
  if (status === 422) return "Check the account details and try again.";
  return "The server could not complete your request. Please try again.";
}
