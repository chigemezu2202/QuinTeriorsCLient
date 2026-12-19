import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, CircleAlert } from "lucide-react";
import Link from "next/link";
import { StudioPanel } from "./studio-panel";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center px-3 py-5 sm:p-7 lg:p-10">
      <div className="grid w-full min-w-0 max-w-[500px] overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm md:min-h-[560px] md:max-w-[1000px] md:grid-cols-[44%_1fr] lg:min-h-[600px] lg:grid-cols-[47%_1fr]">
        <StudioPanel />
        <section className="flex min-w-0 items-center px-5 py-8 sm:px-10 sm:py-11 md:px-8 lg:px-12">
          <div className="mx-auto w-full min-w-0 max-w-[388px]">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

export function BackToLogin() {
  return (
    <Link href="/login" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" /> Back to sign in
    </Link>
  );
}

export function AuthError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </div>
  );
}

export function RecoveryHeading({ icon: Icon, title, children }: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div aria-live="polite">
      <div className="mb-5 grid size-12 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Icon className="size-[22px]" aria-hidden="true" strokeWidth={1.65} />
      </div>
      <h1 className="font-serif text-[32px] leading-tight tracking-[-0.04em] sm:text-[38px]">{title}</h1>
      {children && <p className="mt-2 text-sm leading-6 text-muted-foreground">{children}</p>}
    </div>
  );
}
