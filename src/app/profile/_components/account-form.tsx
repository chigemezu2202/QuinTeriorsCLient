"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Circle, KeyRound, LoaderCircle, Mail, MailCheck, ShieldCheck } from "lucide-react";
import { adminError, useCurrentAdmin } from "@/app/admins/_components/admin-data";
import { updateAccount } from "@providers/auth-provider/auth-provider.client";
import { AuthError } from "@/components/refine-ui/form/auth-layout";
import { InputPassword } from "@/components/refine-ui/form/input-password";
import { WorkspaceBanner } from "@/components/refine-ui/layout/workspace-banner";
import { RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fieldStyle = "mt-2 h-12 rounded-lg shadow-none";

export function AccountForm({ mode }: { mode: "password" | "email" }) {
  const { result: admin, query } = useCurrentAdmin();
  const passwordMode = mode === "password";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [checks, setChecks] = useState([false, false, false]);

  function checkPasswords(form: HTMLFormElement) {
    const fields = new FormData(form);
    const current = String(fields.get("currentPassword"));
    const next = String(fields.get("newPassword"));
    const rules = [
      next.length >= 8 && new TextEncoder().encode(next).length <= 72,
      !!current && !!next && current !== next,
      !!next && next === fields.get("confirmPassword"),
    ];
    setChecks(rules);
    return rules;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!admin || pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const currentPassword = String(values.get("currentPassword"));
    const newEmail = String(values.get("newEmail")).trim().toLowerCase();
    if (passwordMode) {
      const [valid, different, match] = checkPasswords(form);
      if (!valid) return setError("Use at least 8 characters and no more than 72 bytes.");
      if (!different) return setError("Choose a password different from your current password.");
      if (!match) return setError("Passwords don’t match. Please confirm the new password.");
    } else if (newEmail === admin.email.toLowerCase()) {
      return setError("Enter an email address different from your current one.");
    }

    setPending(true);
    setError("");
    const result = await updateAccount(passwordMode
      ? { path: "change-password", body: { currentPassword, newPassword: String(values.get("newPassword")) } }
      : { path: "change-email", body: { currentPassword, newEmail } });
    if (!result.success) {
      setError(result.message);
      setPending(false);
      return;
    }
    form.reset();
    if (passwordMode) {
      window.location.replace("/login?password=changed");
    } else {
      setSentTo(newEmail);
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <WorkspaceBanner title={passwordMode ? "Change password" : "Change email"} eyebrow={
        <Link href="/profile" className="-my-2 flex min-h-9 items-center gap-2 tracking-[0.16em] uppercase hover:underline">
          <ArrowLeft aria-hidden="true" className="size-3.5" /> My profile
        </Link>
      } />
      {query.isError ? (
        <RecordLoadError message={adminError(query.error)} retry={query.refetch} />
      ) : !admin ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading your profile…</p>
      ) : sentTo ? (
        <RecordPanel title="Check your new inbox" icon={MailCheck}>
          <p role="status" className="max-w-xl text-sm leading-6 wrap-anywhere">
            We sent a verification link to <strong>{sentTo}</strong>. Stay signed in and open the link within 15 minutes.
            Your current email will work until you confirm the change.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-11 rounded-lg"><Link href="/profile">Back to profile</Link></Button>
            <Button variant="outline" className="h-11 rounded-lg" onClick={() => setSentTo("")}>Request another link</Button>
          </div>
        </RecordPanel>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[40rem]/main:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <RecordPanel title={passwordMode ? "Password details" : "Sign-in email"} icon={passwordMode ? KeyRound : Mail}>
            <form method="post" className="grid min-w-0 gap-5" onSubmit={submit} aria-busy={pending}
              onChange={(event) => { setError(""); if (passwordMode) checkPasswords(event.currentTarget); }}>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Current email</p>
                <p className="mt-1 text-sm font-medium wrap-anywhere">{admin.email}</p>
                <input type="hidden" name="username" autoComplete="username" value={admin.email} />
              </div>
              {!passwordMode && (
                <div>
                  <Label htmlFor="newEmail">New email address</Label>
                  <Input type="email" name="newEmail" id="newEmail" placeholder="you@example.com" autoComplete="email"
                    autoCapitalize="none" spellCheck={false} maxLength={255} required disabled={pending} className={fieldStyle} />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="currentPassword">Current password</Label>
                  {!admin.verification_required && (
                    <Link href="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
                  )}
                </div>
                <InputPassword name="currentPassword" id="currentPassword" autoComplete="current-password"
                  placeholder="Enter current password" required disabled={pending} className={fieldStyle} />
                {admin.verification_required && (
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">
                    Forgot your password? Ask a super admin for help. Password reset emails are available after verification.
                  </p>
                )}
              </div>
              {passwordMode && (
                <>
                  <div>
                    <Label htmlFor="newPassword">New password</Label>
                    <InputPassword name="newPassword" id="newPassword" autoComplete="new-password" minLength={8}
                      placeholder="At least 8 characters" required disabled={pending} className={fieldStyle} />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Confirm new password</Label>
                    <InputPassword name="confirmPassword" id="confirmPassword" autoComplete="new-password" minLength={8}
                      placeholder="Repeat new password" required disabled={pending} className={fieldStyle} />
                  </div>
                </>
              )}
              <AuthError message={error} />
              <div className="flex flex-wrap items-center gap-2.5 border-t pt-5">
                <Button type="submit" disabled={pending} className="h-11 flex-1 rounded-lg @min-[30rem]/main:flex-none">
                  {pending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                  {passwordMode ? (pending ? "Updating…" : "Change password") : (pending ? "Sending…" : "Send verification link")}
                </Button>
                <Button asChild variant="outline" className="h-11 rounded-lg">
                  <Link href="/profile">Cancel</Link>
                </Button>
              </div>
            </form>
          </RecordPanel>
          <RecordPanel icon={ShieldCheck} title={passwordMode ? "Password requirements" : "Email verification"}>
            {passwordMode ? (
              <ul className="grid gap-3.5 text-sm">
                {["At least 8 characters, up to 72 bytes", "Different from your current password", "New passwords match"].map((text, index) => (
                  <li key={text} className="flex items-start gap-2.5">
                    {checks[index] ? <Check aria-label="Met" className="mt-0.5 size-4 shrink-0 text-primary" />
                      : <Circle aria-label="Pending" className="mt-1 size-3 shrink-0 text-muted-foreground" />}
                    {text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6">
                We’ll send a link to your new email. Stay signed in until you confirm. Your new address will be used for sign-in and password recovery.
              </p>
            )}
            <p className="border-t pt-4 text-sm leading-6 text-muted-foreground">
              {passwordMode
                ? "Changing your password signs you out on all devices, including this one."
                : "Confirming the change signs you out on all devices. For Google sign-in, use the account matching your new email."}
            </p>
          </RecordPanel>
        </div>
      )}
    </div>
  );
}
