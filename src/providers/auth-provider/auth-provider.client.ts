"use client";

import type { AuthProvider } from "@refinedev/core";
import Cookies from "js-cookie";
import { readSession } from "./session";

const BASE_DOMAIN = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const API_URL = `${BASE_DOMAIN.replace(/\/$/, "")}/api/v1`;

export type LoginInput = { rememberMe: boolean } & (
  | { email: string; password: string }
  | { credential: string }
);

export async function getGoogleClientId(signal: AbortSignal): Promise<string | null> {
  const response = await fetch(`${API_URL}/auth/google`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Google sign-in unavailable");
  const { data } = await response.json();
  return data?.clientId || null;
}

type RecoveryRequest =
  | { path: "forgot-password"; body: { email: string } }
  | { path: "reset-password/verify"; body: { token: string } }
  | { path: "reset-password"; body: { token: string; password: string } };

type AccountUpdate =
  | { path: "me"; body: { full_name: string | null; phone: string | null; photo: string | null } }
  | { path: "verify-email"; body: { code: string } }
  | { path: "verify-email/resend"; body: Record<string, never> }
  | { path: "change-password"; body: { currentPassword: string; newPassword: string } }
  | { path: "change-email"; body: { currentPassword: string; newEmail: string } }
  | { path: "change-email/confirm"; body: { token: string } };

type AccountResult =
  | { success: true }
  | { success: false; invalidLink?: boolean; message: string };

// Keep reset links and new passwords out of the query and mutation caches.
export function requestRecovery(request: RecoveryRequest) {
  return postAccountRequest(request);
}

export function updateAccount(request: AccountUpdate) {
  return postAccountRequest(request);
}

async function postAccountRequest({ path, body }: RecoveryRequest | AccountUpdate): Promise<AccountResult> {
  const authenticated = ["change-email", "change-password", "verify-email", "verify-email/resend", "me"].includes(path);
  const confirm = path === "change-email/confirm";
  const session = readAuthCookie();
  function expired() {
    if (session?.token === readAuthCookie()?.token) Cookies.remove("auth", { path: "/" });
    window.location.replace("/login");
    return { success: false as const, message: "Your session has expired. Please sign in again." };
  }
  if (authenticated && !session) return expired();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${API_URL}/auth/${path}`, {
      method: path === "me" ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authenticated && session ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.success === true) {
      const signedOut = path === "change-password" || path === "reset-password"
        || (confirm && session?.admin.id === result.data?.id);
      if (signedOut && session?.token === readAuthCookie()?.token) Cookies.remove("auth", { path: "/" });
      return { success: true };
    }
    if (authenticated && response.status === 401) return expired();
    if (path === "verify-email" && [400, 422].includes(response.status)) {
      return { success: false, message: "Incorrect or expired code. After five attempts, request a new code." };
    }
    if (path === "me" && response.status === 422) {
      return { success: false, message: "Check your name, phone number and photo." };
    }
    if (authenticated && response.status === 400) return { success: false, message: "Your current password is incorrect." };
    if (response.status === 409) {
      return { success: false, invalidLink: confirm, message: "That email address is already in use." };
    }
    if (response.status === 410 || (confirm && response.status === 422)) {
      return { success: false, invalidLink: true, message: "This link has expired or already been used." };
    }
    if (response.status === 429) {
      return { success: false, message: "Too many attempts. Wait a minute and try again." };
    }
    if (response.status === 422) {
      return { success: false, message: path === "forgot-password" || path === "change-email"
        ? "Enter a valid email address."
        : "Use at least 8 characters and no more than 72 bytes." };
    }
    if (path === "verify-email/resend") return { success: false, message: "Couldn’t send a code. Try again or contact a super admin." };
    if (path === "change-email") return { success: false, message: "Couldn’t send the verification email. Please try again." };
    if (authenticated || confirm) return { success: false, message: "Unable to update your account. Please try again." };
    return { success: false, message: "Password recovery is unavailable. Try again later or contact a super admin." };
  } catch {
    return { success: false, message: "Unable to connect. Check your internet connection and try again." };
  } finally {
    clearTimeout(timeout);
  }
}

function readAuthCookie() {
  return readSession(Cookies.get("auth"));
}

function loginError(message: string) {
  return { success: false, error: { name: "Sign-in failed", message } };
}

export const authProviderClient: AuthProvider = {
  login: async ({ rememberMe, ...credentials }: LoginInput) => {
    const method = "credential" in credentials ? "google" : "login";
    try {
      const response = await fetch(`${API_URL}/auth/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const body = await response.json().catch(() => null);

      if (response.status === 429) {
        return loginError("Too many sign-in attempts. Wait a minute and try again.");
      }
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          return loginError(body?.error || "Check your sign-in details and try again.");
        }
        if (response.status === 422) return loginError("Check your sign-in details and try again.");
        return loginError("Sign-in is temporarily unavailable. Please try again.");
      }

      const session = readSession(JSON.stringify(body?.data));
      if (!session) return loginError("Unable to start your session. Please try again.");

      const { token, admin, expires } = session;
      Cookies.set("auth", JSON.stringify({ token, admin }), {
        ...(rememberMe ? { expires } : {}),
        sameSite: "lax",
        secure: window.location.protocol === "https:",
        path: "/",
      });
      if (readAuthCookie()?.token !== token) {
        return loginError("Allow cookies for this site and try signing in again.");
      }

      return { success: true, redirectTo: "/dashboard" };
    } catch {
      return loginError("Unable to connect. Check your internet connection and try again.");
    }
  },
  logout: async () => {
    const auth = readAuthCookie();

    if (auth?.token) {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.token}`,
          "Content-Type": "application/json",
        },
      }).catch(() => null);
    }

    Cookies.remove("auth", { path: "/" });

    return {
      success: true,
      redirectTo: "/login",
    };
  },
  check: async () => {
    const auth = readAuthCookie();
    if (auth?.token) {
      return {
        authenticated: true,
      };
    }

    return {
      authenticated: false,
      logout: true,
      redirectTo: "/login",
    };
  },
  getPermissions: async () => {
    const auth = readAuthCookie();
    if (auth?.admin?.role) {
      return [auth.admin.role];
    }
    return null;
  },
  getIdentity: async () => {
    const auth = readAuthCookie();
    if (auth?.admin) {
      return auth.admin;
    }
    return null;
  },
  onError: async (error) => {
    if (error?.response?.status === 401 || error?.statusCode === 401) {
      Cookies.remove("auth", { path: "/" });
      return {
        logout: true,
        redirectTo: "/login",
      };
    }

    return { error };
  },
};
