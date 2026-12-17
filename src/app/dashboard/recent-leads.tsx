import type { HttpError } from "@refinedev/core";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { type Lead, leadErrorMessage, serviceId, serviceName } from "../leads/_components/lead";
import { LeadLoadError, LeadStatusBadge, LeadTime } from "../leads/_components/lead-display";
import type { useLeadServices } from "../leads/_components/use-lead-services";

type RecentLeadsProps = {
  leads: Lead[];
  pending: boolean;
  error: HttpError | null;
  retry: () => void;
  services: ReturnType<typeof useLeadServices>;
};

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return (words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : "")).toUpperCase();
}

export function RecentLeads({ leads, pending, error, retry, services }: RecentLeadsProps) {
  return (
    <section aria-labelledby="recent-leads" className="min-w-0 overflow-hidden rounded-xl border bg-card">
      <div className="flex h-[62px] items-center justify-between px-5">
        <h2 id="recent-leads" className="text-[17px] font-semibold">Recent leads</h2>
        <Link href="/leads" className="flex h-11 items-center gap-2 text-[13px] font-semibold text-primary hover:underline">
          View all <ArrowUpRight className="size-[15px]" aria-hidden="true" />
        </Link>
      </div>
      {pending ? (
        <div role="status">
          <span className="sr-only">Loading recent leads</span>
          <div className="hidden h-[37px] border-t bg-muted @min-[38rem]/main:block" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex h-[88px] items-center gap-3 border-t px-5 @min-[38rem]/main:h-[65px]">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="ml-auto h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-4"><LeadLoadError message={leadErrorMessage(error)} retry={retry} /></div>
      ) : !leads.length ? (
        <p className="border-t px-5 py-8 text-sm text-muted-foreground">No leads yet.</p>
      ) : (
        <>
          {services.failed && (
            <div className="p-4">
              <LeadLoadError message="Some service names could not be loaded." retry={services.retry} />
            </div>
          )}
          <LeadRows leads={leads} services={services} />
        </>
      )}
    </section>
  );
}

const columns = "@min-[38rem]/main:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)_minmax(90px,0.6fr)_120px]";
const badgeTint = {
  new: "bg-sky-100",
  contacted: "bg-amber-100",
  closed: "bg-emerald-100",
};

function LeadRows({ leads, services }: Pick<RecentLeadsProps, "leads" | "services">) {
  return (
    <table aria-labelledby="recent-leads" className="block w-full text-left text-[13px] leading-[17px] text-muted-foreground">
      <thead className="sr-only @min-[38rem]/main:not-sr-only @min-[38rem]/main:block">
        <tr className={`grid h-[37px] items-center border-t bg-muted px-5 text-xs [&>th]:font-normal ${columns}`}>
          <th scope="col">Client</th>
          <th scope="col">Service</th>
          <th scope="col">Status</th>
          <th scope="col">Received</th>
        </tr>
      </thead>
      <tbody className="block">
        {leads.map((lead) => {
          const name = serviceName(lead, services.names);
          const service = name || (!serviceId(lead) ? "—" : services.loading ? "Loading…" : "Unavailable");
          return (
            <tr
              key={lead.id}
              className={`relative grid min-h-[88px] grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-y-[9px] border-t px-[15px] hover:bg-muted focus-within:inset-ring-2 focus-within:inset-ring-ring @min-[38rem]/main:min-h-[65px] @min-[38rem]/main:px-5 ${columns}`}
            >
              <td className="min-w-0 pr-3">
                <Link
                  href={`/leads/show/${lead.id}`}
                  className="flex items-center gap-[9px] text-card-foreground after:absolute after:inset-0 focus-visible:outline-none"
                >
                  <span aria-hidden="true" className="grid size-[33px] shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-primary">
                    {initials(lead.name)}
                  </span>
                  <span className="truncate" title={lead.name}>{lead.name}</span>
                </Link>
              </td>
              <td className="col-start-1 row-start-2 truncate pr-3 @min-[38rem]/main:col-auto @min-[38rem]/main:row-auto" title={name}>
                {service}
              </td>
              <td className="justify-self-end @min-[38rem]/main:justify-self-start">
                <LeadStatusBadge
                  status={lead.status}
                  className={`rounded-full border-0 px-2.5 py-1 font-normal ${badgeTint[lead.status]}`}
                />
              </td>
              <td className="flex items-center justify-end whitespace-nowrap @min-[38rem]/main:justify-between">
                <LeadTime value={lead.created_at} dateOnly />
                <ChevronRight aria-hidden="true" className="hidden size-[15px] @min-[38rem]/main:block" />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
