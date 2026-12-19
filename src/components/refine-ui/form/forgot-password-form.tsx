"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, KeyRound, LoaderCircle, Mail, MailCheck } from "lucide-react";
import { requestRecovery } from "@providers/auth-provider/auth-provider.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthError, AuthLayout, BackToLogin, RecoveryHeading } from "./auth-layout";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || (sent && seconds > 0)) return;
    setPending(true);
    setError("");
    const result = await requestRecovery({ path: "forgot-password", body: { email: email.trim() } });
    setPending(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSent(true);
    setSeconds(60);
  }

  return (
    <AuthLayout>
      {sent ? (
        <RecoveryHeading title="Check your email" icon={MailCheck}>
          If <strong className="text-foreground [overflow-wrap:anywhere]">{email.trim()}</strong> belongs to an
          administrator, a reset link will arrive shortly. It expires in 15 minutes.
        </RecoveryHeading>
      ) : (
        <RecoveryHeading title="Forgot password?" icon={KeyRound}>
          Enter your administrator email address to request a password reset link.
        </RecoveryHeading>
      )}

      <form method="post" className="mt-6" onSubmit={send} aria-busy={pending}>
        {sent ? (
          <p className="text-sm leading-6 text-muted-foreground">
            Check your spam folder before requesting another link.
          </p>
        ) : (
          <>
            <Label htmlFor="email">Email address</Label>
            <div className="relative mt-2">
              <Mail aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="you@example.com"
                className="h-12 rounded-lg pl-11 shadow-none"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(""); }}
                maxLength={255}
                disabled={pending}
                required
              />
            </div>
          </>
        )}
        <AuthError message={error} />
        <Button type="submit" disabled={pending || (sent && seconds > 0)} className="mt-5 h-12 w-full rounded-lg shadow-none">
          {pending ? <>Sending… <LoaderCircle aria-hidden="true" className="animate-spin" /></>
            : sent && seconds > 0 ? `Resend link in ${seconds}s`
            : <>{sent ? "Resend link" : "Send reset link"} <ArrowRight aria-hidden="true" /></>}
        </Button>
        {sent && (
          <button
            type="button"
            disabled={pending}
            className="mt-2 min-h-11 w-full text-sm font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => { setError(""); setSent(false); }}
          >
            Use a different email
          </button>
        )}
      </form>
      <BackToLogin />
    </AuthLayout>
  );
}
