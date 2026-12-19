"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLogin } from "@refinedev/core";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import type { LoginInput } from "@providers/auth-provider/auth-provider.client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleSignIn } from "./google-sign-in";
import { InputPassword } from "./input-password";
import { AuthError, AuthLayout } from "./auth-layout";

function returnPath(to: string | null) {
  if (to?.startsWith("/") && !to.startsWith("//") && !/[\\\s]/.test(to)) {
    return to;
  }
  return "/dashboard";
}

export function SignInForm() {
  const params = useSearchParams();
  const [rememberMe, setRememberMe] = useState(false);
  const { mutate, isPending, data, error, reset } = useLogin<LoginInput>({
    mutationOptions: {
      gcTime: 0,
      retry: false,
      networkMode: "always",
      onSuccess(result) {
        // Start a fresh workspace with the new cookie and no previous admin's cached data.
        if (result.success) window.location.replace(returnPath(params.get("to")));
      },
    },
  });
  const busy = isPending || data?.success === true;
  const message = data?.error?.message || error?.message;

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    mutate({
      email: String(fields.get("email")).trim(),
      password: String(fields.get("password")),
      rememberMe,
    });
  }

  return (
    <AuthLayout>
      <h1 className="font-serif text-[34px] leading-tight tracking-[-0.04em] sm:text-[40px]">Welcome back</h1>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        Sign in to your administrator account.
      </p>
      {params.get("password") === "changed" && (
        <p role="status" className="mt-4 rounded-lg bg-secondary p-3 text-sm leading-5 text-secondary-foreground">
          Password changed. You’ve been signed out on all devices. Sign in with your new password.
        </p>
      )}
      <form
        method="post"
        onSubmit={signIn}
        onChange={() => { if (message) reset(); }}
        className="mt-7"
        aria-busy={busy}
      >
        <Label htmlFor="email">Email address</Label>
        <div className="relative mt-2">
          <Mail aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            className="h-12 rounded-lg pl-11 shadow-none"
            disabled={busy}
            required
          />
        </div>
        <Label htmlFor="password" className="mt-5">Password</Label>
        <div className="relative mt-2">
          <LockKeyhole aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-muted-foreground" />
          <InputPassword
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            minLength={8}
            className="h-12 rounded-lg pl-11 shadow-none"
            disabled={busy}
            required
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-sm">
          <Label className="min-h-11 cursor-pointer gap-2.5 font-normal" htmlFor="remember">
            <Checkbox
              id="remember"
              checked={rememberMe}
              disabled={busy}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              className="size-[18px]"
            />
            Remember me
          </Label>
          <Link href="/forgot-password" className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        <AuthError message={message} />
        <Button type="submit" disabled={busy} className="mt-4 h-12 w-full rounded-lg shadow-none">
          {busy ? <>Signing in… <LoaderCircle aria-hidden="true" className="animate-spin" /></> : <>Sign in <ArrowRight aria-hidden="true" /></>}
        </Button>
      </form>
      <GoogleSignIn disabled={busy} onSignIn={(credential) => {
        if (!busy) mutate({ credential, rememberMe });
      }} />
    </AuthLayout>
  );
}
