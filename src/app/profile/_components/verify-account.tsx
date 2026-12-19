"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useLogout } from "@refinedev/core";
import { MailCheck } from "lucide-react";
import { AuthError, AuthLayout, RecoveryHeading } from "@/components/refine-ui/form/auth-layout";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateAccount } from "@providers/auth-provider/auth-provider.client";

export function VerifyAccount({ email, restricted = false }: { email: string; restricted?: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const { mutate: logout } = useLogout();

  async function verify(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    setSent(false);
    const result = await updateAccount(event
      ? { path: "verify-email", body: { code: String(new FormData(event.currentTarget).get("code")).trim() } }
      : { path: "verify-email/resend", body: {} });
    if (result.success && event) {
      window.location.replace(restricted ? "/dashboard" : "/profile");
      return;
    }
    if (result.success) setSent(true);
    else setError(result.message);
    setPending(false);
  }

  const panel = (
    <>
      <RecoveryHeading title="Verify your email" icon={MailCheck}>
        {restricted ? "To access the workspace, enter the six-digit code sent to " : "Request a six-digit code for "}
        <strong className="wrap-anywhere text-foreground">{email}</strong>. Codes expire in 15 minutes.
      </RecoveryHeading>
      <form method="post" className="mt-6 grid gap-3" onSubmit={verify}>
        <Label htmlFor="code">Verification code</Label>
        <Input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"
          maxLength={6} required className="h-12 rounded-lg text-center text-lg tracking-[0.35em]" />
        <AuthError message={error} />
        {sent && <p role="status" className="text-sm text-muted-foreground">Code sent. Check your inbox and spam folder.</p>}
        <Button disabled={pending} type="submit" className="h-12 rounded-lg">Verify email</Button>
        <Button type="button" disabled={pending} variant="outline" className="h-11 rounded-lg" onClick={() => verify()}>
          {restricted || sent ? "Resend code" : "Send code"}
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-primary">
        <Link className="py-3 hover:underline" href="/profile/change-email">Wrong email? Change it</Link>
        {restricted ? <button type="button" className="py-3 hover:underline" onClick={() => logout()}>Sign out</button>
          : <Link href="/profile" className="py-3 hover:underline">Cancel</Link>}
      </div>
    </>
  );
  return restricted ? <AuthLayout>{panel}</AuthLayout> : <section className="mx-auto w-full max-w-lg rounded-xl border bg-card p-6">{panel}</section>;
}
