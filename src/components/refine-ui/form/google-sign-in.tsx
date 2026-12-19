"use client";

import Script from "next/script";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { getGoogleClientId } from "@providers/auth-provider/auth-provider.client";

type GoogleIdentity = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(container: HTMLElement, options: {
    theme: "outline" | "filled_black";
    size: "large";
    text: "signin_with";
    width: number;
  }): void;
};

type GoogleSignInProps = {
  onSignIn: (credential: string) => void;
  disabled: boolean;
};

export function GoogleSignIn({ onSignIn, disabled }: GoogleSignInProps) {
  const { resolvedTheme } = useTheme();
  const [clientId, setClientId] = useState<string | null>(null);
  const [identity, setIdentity] = useState<GoogleIdentity | null>(null);
  const [failed, setFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onSignIn);

  useEffect(() => {
    callback.current = onSignIn;
  }, [onSignIn]);

  useEffect(() => {
    const controller = new AbortController();
    getGoogleClientId(controller.signal)
      .then(setClientId)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!clientId || !identity) return;
    let active = true;
    identity.initialize({
      client_id: clientId,
      callback: ({ credential }) => {
        if (active && credential) callback.current(credential);
      },
    });
    return () => { active = false; };
  }, [identity, clientId]);

  useEffect(() => {
    const element = container.current;
    if (!identity || !element) return;
    let previousWidth = 0;
    const observer = new ResizeObserver(() => {
      const width = Math.min(400, element.clientWidth);
      if (!width || width === previousWidth) return;
      previousWidth = width;
      element.replaceChildren();
      identity.renderButton(element, {
        theme: resolvedTheme === "dark" ? "filled_black" : "outline",
        size: "large",
        text: "signin_with",
        width,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [identity, resolvedTheme]);

  if (failed) {
    return (
      <p role="status" className="mt-5 text-sm text-muted-foreground">
        Google sign-in is unavailable. Use your password or refresh the page.
      </p>
    );
  }
  if (!clientId) return null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => {
          const { google } = window as Window & { google?: { accounts: { id: GoogleIdentity } } };
          if (google?.accounts?.id) setIdentity(google.accounts.id);
          else setFailed(true);
        }}
        onError={() => setFailed(true)}
      />
      <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
      </div>
      <div inert={disabled} className="grid min-h-10 min-w-0 items-center">
        {!identity && <span role="status" className="text-center text-sm text-muted-foreground">Loading Google sign-in…</span>}
        <div ref={container} className="flex min-w-0 justify-center" />
      </div>
    </>
  );
}
