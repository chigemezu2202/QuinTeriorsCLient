import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Layout } from "@/components/refine-ui/layout/layout";
import { authProviderServer } from "@providers/auth-provider/auth-provider.server";

export const metadata = { title: "My profile | QuinTeriors" };

export default async function ProfileLayout({ children }: { children: ReactNode }) {
  const { authenticated } = await authProviderServer.check();
  if (!authenticated) redirect("/login");
  return <Layout>{children}</Layout>;
}
