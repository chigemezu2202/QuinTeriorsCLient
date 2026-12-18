"use client";

import { useList } from "@refinedev/core";
import {
  ArrowUpRight, GalleryHorizontal, Inbox, Layers, MessageSquareQuote,
  Plus, RefreshCw, type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { WorkspaceBanner, bannerAction } from "@/components/refine-ui/layout/workspace-banner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type Lead, serviceId } from "../leads/_components/lead";
import { useLeadServices } from "../leads/_components/use-lead-services";
import { QuickActions } from "./quick-actions";
import { RecentLeads } from "./recent-leads";

export default function DashboardPage() {
  const { result, query } = useList<Lead>({
    resource: "leads",
    pagination: { currentPage: 1, pageSize: 4 },
    sorters: [{ field: "created_at", order: "desc" }],
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const services = useLeadServices(result.data.map(serviceId), { includeTotal: true });

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Studio overview">
        <Button asChild className={bannerAction}>
          <Link href="/leads/create">
            <Plus aria-hidden="true" /> New lead
          </Link>
        </Button>
      </WorkspaceBanner>

      <section
        aria-label="Studio totals"
        className="grid grid-cols-2 gap-2.5 @min-[42rem]/main:grid-cols-4 @min-[54rem]/main:gap-[18px]"
      >
        <Metric
          label="Client leads"
          icon={Inbox}
          href="/leads"
          pending={query.isPending}
          total={result.total}
          retry={query.refetch}
        />
        <CollectionMetric resource="portfolio" label="Portfolio projects" icon={GalleryHorizontal} />
        <Metric
          label="Services"
          icon={Layers}
          href="/services"
          pending={services.pending}
          total={services.total}
          retry={services.retry}
        />
        <CollectionMetric resource="testimonials" label="Testimonials" icon={MessageSquareQuote} />
      </section>

      <div className="grid items-start gap-[18px] @min-[58rem]/main:grid-cols-[minmax(0,1fr)_245px]">
        <RecentLeads
          leads={result.data}
          pending={query.isPending}
          error={query.error}
          retry={query.refetch}
          services={services}
        />
        <QuickActions />
      </div>
    </div>
  );
}

type MetricProps = {
  icon: LucideIcon;
  label: string;
  href: string;
  total?: number;
  pending: boolean;
  retry: () => void;
};

function CollectionMetric({ resource, label, icon }: {
  resource: "portfolio" | "testimonials";
  label: string;
  icon: LucideIcon;
}) {
  const { result, query } = useList({
    resource,
    pagination: { currentPage: 1, pageSize: 1 },
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return (
    <Metric
      label={label}
      icon={icon}
      href={`/${resource}`}
      total={result.total}
      pending={query.isPending}
      retry={query.refetch}
    />
  );
}

function Metric({ icon: Icon, label, href, total, pending, retry }: MetricProps) {
  const unavailable = !pending && total == null;

  return (
    <div className="relative flex min-w-0 flex-col rounded-xl border bg-card p-3.5 transition-colors hover:border-ring/60 @min-[42rem]/main:p-5">
      <div className="flex items-center justify-between">
        <Icon className="size-[19px] stroke-[1.8] text-primary" aria-hidden="true" />
        {unavailable ? (
          <button
            type="button"
            className="absolute top-0 right-0 z-10 grid size-11 place-items-center rounded-xl text-primary hover:bg-accent"
            aria-label={`Retry loading ${label.toLowerCase()}`}
            onClick={() => retry()}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <ArrowUpRight className="size-[15px] text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <Link
        href={href}
        className="mt-2.5 flex flex-col gap-0.5 rounded-xl after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring @min-[42rem]/main:mt-3"
      >
        <span aria-live="polite" className="flex h-[29px] items-center text-2xl font-semibold tracking-tight tabular-nums @min-[42rem]/main:h-[35px] @min-[42rem]/main:text-[30px]">
          {pending ? (
            <Skeleton className="h-6 w-12" />
          ) : unavailable ? (
            <span className="text-sm tracking-normal text-muted-foreground">Unavailable</span>
          ) : total}
        </span>
        <span className="text-xs leading-4 text-muted-foreground @min-[42rem]/main:text-sm @min-[42rem]/main:leading-[17px]">{label}</span>
      </Link>
    </div>
  );
}
