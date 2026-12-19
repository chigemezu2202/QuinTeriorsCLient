import type { AuthProvider } from "@refinedev/core";
import { cookies } from "next/headers";
import { readSession } from "./session";

export const authProviderServer: Pick<AuthProvider, "check"> = {
  check: async () => {
    const cookieStore = await cookies();
    const session = readSession(cookieStore.get("auth")?.value);
    return session
      ? { authenticated: true }
      : { authenticated: false, logout: true, redirectTo: "/login" };
  },
};
