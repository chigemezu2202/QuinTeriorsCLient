"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, Link2Off, LoaderCircle, MailCheck } from "lucide-react";
import { updateAccount } from "@providers/auth-provider/auth-provider.client";
import { AuthError, AuthLayout, BackToLogin, RecoveryHeading } from "@/components/refine-ui/form/auth-layout";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const onChange = () => { if (location.hash) setVersion(v => v + 1); };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return <EmailConfirmation key={version} />;
}

function EmailConfirmation() {
  const token = useRef<string | null>(null);
  const [step, setStep] = useState<"loading" | "confirm" | "pending" | "done" | "invalid">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (token.current !== null) return;
    token.current = new URLSearchParams(location.hash.slice(1)).get("token") ?? "";
    history.replaceState(history.state, "", location.pathname);
    setStep(/^[A-Za-z0-9_-]{43}$/.test(token.current) ? "confirm" : "invalid");
  }, []);

  async function confirm() {
    if (step !== "confirm" || !token.current) return;
    setStep("pending");
    setError("");
    const result = await updateAccount({ path: "change-email/confirm", body: { token: token.current } });
    if (result.success) {
      setStep("done");
    } else {
      setError(result.message);
      setStep(result.invalidLink ? "invalid" : "confirm");
    }
  }

  return (
    <AuthLayout>
      {step === "done" ? (
        <RecoveryHeading title="Email verified" icon={CircleCheck}>
          Your sign-in email has changed. Sign in again with your new address.
        </RecoveryHeading>
      ) : step === "invalid" ? (
        <RecoveryHeading title="Link unavailable" icon={Link2Off}>
          {error || "This link is missing or invalid."} Request a new link from My profile.
        </RecoveryHeading>
      ) : (
        <>
          <RecoveryHeading title="Confirm email change" icon={MailCheck}>
            Only confirm if you requested this change. This address will be used for sign-in and password recovery.
          </RecoveryHeading>
          <AuthError message={error} />
          <Button className="mt-6 h-12 w-full rounded-lg" disabled={step !== "confirm"} onClick={confirm}>
            {step === "pending" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
            Confirm new email
          </Button>
        </>
      )}
      <BackToLogin />
    </AuthLayout>
  );
}
