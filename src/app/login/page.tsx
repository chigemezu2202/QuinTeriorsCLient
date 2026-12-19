import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/refine-ui/form/sign-in-form";
import { authProviderServer } from "@providers/auth-provider/auth-provider.server";

export const metadata: Metadata = { title: "Sign in | QuinTeriors" };

export default async function Login() {
  const { authenticated } = await authProviderServer.check();
  if (authenticated) redirect("/dashboard");

  return <SignInForm />;
}
