"use client";

import Link from "next/link";
import { CalendarDays, Clock3, KeyRound, RefreshCw, ShieldCheck, UserRound } from "lucide-react";
import { useCurrentAdmin, adminError } from "@/app/admins/_components/admin-data";
import { ProfileDetails } from "./_components/profile-details";
import { WorkspaceBanner, bannerAction, bannerOutline } from "@/components/refine-ui/layout/workspace-banner";
import { RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { result: admin, query } = useCurrentAdmin();

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <WorkspaceBanner title="My profile" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Account</>}>
        <Button variant="outline" className={bannerOutline} disabled={query.isFetching} onClick={() => query.refetch()}>
          <RefreshCw aria-hidden="true" className={query.isFetching ? "animate-spin" : ""} /> Refresh
        </Button>
        <Button asChild className={bannerAction}>
          <Link href="/profile/change-password"><KeyRound aria-hidden="true" /> Change password</Link>
        </Button>
      </WorkspaceBanner>

      {query.isError ? (
        <RecordLoadError message={adminError(query.error)} retry={query.refetch} />
      ) : !admin ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading your profile…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[40rem]/main:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <RecordPanel title="Account details" icon={UserRound}>
            <ProfileDetails admin={admin} refresh={query.refetch} />
          </RecordPanel>
          <div className="grid min-w-0 gap-[18px]">
            <RecordPanel title="Account activity" icon={Clock3}>
              <dl className="grid gap-5 text-sm">
                {[
                  { title: "Last login", value: admin.last_login, icon: Clock3 },
                  { title: "Account created", value: admin.created_at, icon: CalendarDays },
                ].map(({ title, value, icon: Icon }) => (
                  <div key={title} className="flex items-center gap-3 [&+div]:border-t [&+div]:pt-5">
                    <dt className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                      <Icon aria-hidden="true" className="size-[18px]" />
                      <span className="sr-only">{title}</span>
                    </dt>
                    <dd>
                      <span aria-hidden="true" className="mb-1 block text-xs text-muted-foreground">{title}</span>
                      {value ? <RecordTime value={value} /> : "No login recorded"}
                    </dd>
                  </div>
                ))}
              </dl>
            </RecordPanel>
            <RecordPanel title="Email verification" icon={ShieldCheck}>
              {admin.email_verified_at ? (
                <p className="text-sm">Verified on <RecordTime value={admin.email_verified_at} /></p>
              ) : (
                <div className="grid justify-items-start gap-3">
                  <p className="text-sm leading-6 text-muted-foreground">Verify your sign-in email to confirm you can receive password reset links.</p>
                  <Button asChild variant="outline" className="h-11 rounded-lg"><Link href="/profile/verify">Verify email</Link></Button>
                </div>
              )}
            </RecordPanel>
          </div>
        </div>
      )}
    </div>
  );
}
