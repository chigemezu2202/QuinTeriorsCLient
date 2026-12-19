type Session = {
  token: string;
  admin: { id: number; email: string; role: string };
};

// The expiry only controls browser persistence and navigation. The API
// verifies the signature, admin and active session on protected requests.
export function readSession(value?: string) {
  if (!value) return null;

  try {
    const { token, admin } = JSON.parse(value) as Session;
    if (!admin?.id || !admin.email || !admin.role || typeof token !== "string") return null;

    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    const expires = new Date(exp * 1000);
    if (!Number.isSafeInteger(exp) || !(expires.getTime() > Date.now())) return null;

    return { token, admin, expires };
  } catch {
    return null;
  }
}
