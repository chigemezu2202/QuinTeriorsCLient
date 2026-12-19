"use client";

import { useBack, useResourceParams } from "@refinedev/core";
import { ArrowLeft, Pencil, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { RefreshButton } from "@/components/refine-ui/buttons/refresh";
import { WorkspaceBanner, bannerAction, bannerOutline } from "@/components/refine-ui/layout/workspace-banner";

export type RecordLayoutProps = {
  resource: string;
  label: string;
  title?: string;
  editLabel?: string;
  canEdit?: boolean;
  action: "create" | "edit" | "show";
  children: ReactNode;
};

export function RecordLayout({ resource, label, title, editLabel, canEdit = true, action, children }: RecordLayoutProps) {
  const titles = { create: `New ${label}`, edit: `Edit ${label}`, show: `${label[0].toUpperCase()}${label.slice(1)} details` };
  const back = useBack();
  const { id } = useResourceParams();
  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner
        title={title ?? titles[action]}
        eyebrow={
          <button type="button" className="-my-2 flex items-center gap-2 py-2 tracking-[0.16em] uppercase hover:underline" onClick={back}>
            <ArrowLeft aria-hidden="true" className="size-3.5" /> Back
          </button>
        }
      >
        {action !== "create" && <RefreshButton resource={resource} recordItemId={id} variant="outline" className={bannerOutline} />}
        {action === "show" && canEdit && (
          <EditButton recordItemId={id} resource={resource} className={bannerAction}>
            <Pencil aria-hidden="true" /> {editLabel ?? `Edit ${label}`}
          </EditButton>
        )}
      </WorkspaceBanner>
      {children}
    </div>
  );
}

export function RecordPanel({ icon: Icon, title, children }: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border bg-card text-card-foreground">
      <h2 className="flex min-h-[62px] items-center gap-2.5 border-b px-5 text-[17px] font-semibold">
        <Icon className="size-[18px] stroke-[1.8] text-primary" aria-hidden="true" />
        {title}
      </h2>
      <div className="grid min-w-0 gap-5 p-5 @min-[40rem]/main:p-6">{children}</div>
    </section>
  );
}

export const recordGrid = "grid min-w-0 gap-[18px] @min-[46rem]/main:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function RecordTime({ value, dateOnly = false }: {
  value?: string | null;
  dateOnly?: boolean;
}) {
  if (!value) return <>—</>;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <>—</>;
  return (
    <time dateTime={date.toISOString()} title={date.toLocaleString()}>
      {(dateOnly ? dateFormat : timeFormat).format(date)}
    </time>
  );
}

export function RecordLoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/25 bg-card p-4 text-sm">
      <span>{message}</span>
      <Button type="button" variant="outline" size="sm" onClick={() => retry()}>Retry</Button>
    </div>
  );
}
