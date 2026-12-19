"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, CircleCheck, KeyRound, Link2Off, LoaderCircle, LockKeyhole, WifiOff } from "lucide-react";
import { requestRecovery } from "@providers/auth-provider/auth-provider.client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AuthError, AuthLayout, BackToLogin, RecoveryHeading } from "./auth-layout";
import { InputPassword } from "./input-password";

type Step = "checking" | "retry" | "invalid" | "ready" | "saving" | "complete";

export function ResetPasswordForm() {
  // Opening another email link in this tab may only change the URL fragment.
  // Remount the form so verification and any typed password belong to one link.
  const [version, setVersion] = useState(0);
  useEffect(() => {
    function onHashChange() {
      if (window.location.hash) setVersion((current) => current + 1);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  return <ResetPasswordFlow key={version} />;
}

function ResetPasswordFlow() {
  const token = useRef<string | null>(null);
  const [step, setStep] = useState<Step>("checking");
  const [error, setError] = useState("");
  const saving = step === "saving";

  useEffect(() => {
    if (step !== "checking") return;
    if (token.current === null) {
      // The link fragment stays out of HTTP URLs. Keep it in memory only.
      token.current = new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
    if (!/^[A-Za-z0-9_-]{43}$/.test(token.current)) {
      setStep("invalid");
      return;
    }

    let active = true;
    requestRecovery({ path: "reset-password/verify", body: { token: token.current } }).then((result) => {
      if (!active) return;
      if (result.success) {
        setError("");
        setStep("ready");
      } else {
        setError(result.message);
        setStep(result.invalidLink ? "invalid" : "retry");
      }
    });
    return () => { active = false; };
  }, [step]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== "ready" || !token.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password"));
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
      setError("Use at least 8 characters and no more than 72 bytes.");
      form.querySelector<HTMLInputElement>("#password")?.focus();
      return;
    }
    if (password !== fields.get("confirmPassword")) {
      setError("Passwords don’t match. Enter the same password in both fields.");
      form.querySelector<HTMLInputElement>("#confirmPassword")?.focus();
      return;
    }

    setStep("saving");
    setError("");
    const result = await requestRecovery({ path: "reset-password", body: { token: token.current, password } });
    if (!result.success) {
      setError(result.message);
      setStep(result.invalidLink ? "invalid" : "ready");
      return;
    }
    token.current = null;
    setStep("complete");
  }

  return (
    <AuthLayout>
      {step === "checking" ? (
        <RecoveryHeading title="Checking your link…" icon={KeyRound} />
      ) : step === "invalid" ? (
        <>
          <RecoveryHeading title="Link unavailable" icon={Link2Off}>
            This reset link is missing, expired or already used. Open the latest link in your email or request another.
          </RecoveryHeading>
          <Button asChild className="mt-6 h-12 w-full rounded-lg shadow-none">
            <Link href="/forgot-password">Request a new link <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </>
      ) : step === "retry" ? (
        <>
          <RecoveryHeading title="Couldn’t check link" icon={WifiOff}>{error}</RecoveryHeading>
          <Button className="mt-6 h-12 w-full rounded-lg shadow-none" onClick={() => setStep("checking")}>
            Try again
          </Button>
        </>
      ) : step === "complete" ? (
        <>
          <RecoveryHeading title="Password updated" icon={CircleCheck}>
            You’ve been signed out on all devices. Sign in with your new password.
          </RecoveryHeading>
          <Button asChild className="mt-6 h-12 w-full rounded-lg shadow-none">
            <a href="/login">Sign in <ArrowRight aria-hidden="true" /></a>
          </Button>
        </>
      ) : (
        <>
          <RecoveryHeading title="Reset password" icon={KeyRound}>
            Choose a new password with at least 8 characters.
          </RecoveryHeading>
          <form method="post" onSubmit={save} onChange={() => setError("")} aria-busy={saving} className="mt-6">
            {(["password", "confirmPassword"] as const).map((name) => (
              <div key={name} className="mb-5">
                <Label htmlFor={name}>{name === "password" ? "New password" : "Confirm password"}</Label>
                <div className="relative mt-2">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-muted-foreground" />
                  <InputPassword
                    id={name}
                    name={name}
                    autoComplete="new-password"
                    placeholder={name === "password" ? "Enter new password" : "Repeat new password"}
                    className="h-12 rounded-lg pl-11 shadow-none"
                    disabled={saving}
                    minLength={8}
                    required
                  />
                </div>
              </div>
            ))}
            <AuthError message={error} />
            <Button type="submit" disabled={saving} className="mt-1 h-12 w-full rounded-lg shadow-none">
              {saving ? <>Updating… <LoaderCircle aria-hidden="true" className="animate-spin" /></>
                : <>Reset password <Check aria-hidden="true" /></>}
            </Button>
          </form>
        </>
      )}
      {step !== "complete" && <BackToLogin />}
    </AuthLayout>
  );
}
