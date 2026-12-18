"use client";

import { useShow } from "@refinedev/core";
import { ChevronDown, Clock3, Layers, Mail, MessageSquareText, Phone, UserRound } from "lucide-react";

import {
  type Lead, leadErrorMessage, leadErrorNotification, serviceId, serviceName,
} from "../../_components/lead";
import { LeadAvatar, LeadLoadError, LeadStatusBadge, LeadTime } from "../../_components/lead-display";
import { LeadPanel, LeadRecordLayout, recordGrid } from "../../_components/lead-record-layout";
import { useLeadServices } from "../../_components/use-lead-services";

export default function LeadsShow() {
  const { result: lead, query } = useShow<Lead>({
    resource: "leads",
    queryOptions: { retry: false },
    errorNotification: leadErrorNotification,
  });
  const id = serviceId(lead);
  const services = useLeadServices(lead?.service?.name || lead?.service_name ? [] : [id]);

  return (
    <LeadRecordLayout action="show">
      {query.isError ? (
        <LeadLoadError message={leadErrorMessage(query.error)} retry={query.refetch} />
      ) : !lead ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading lead…</p>
      ) : (
        <>
          <div className={recordGrid}>
            <LeadPanel title="Contact details" icon={UserRound}>
              <div className="flex items-center gap-3">
                <LeadAvatar name={lead.name} className="size-12 text-sm" />
                <div className="grid min-w-0 gap-1.5">
                  <h3 className="text-lg leading-6 font-semibold wrap-anywhere">{lead.name}</h3>
                  <LeadStatusBadge status={lead.status} />
                </div>
              </div>
              <dl className="grid gap-4 border-t pt-5 text-sm">
                <div>
                  <dt className="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone aria-hidden="true" className="size-3.5 text-primary" /> Phone
                  </dt>
                  <dd className="wrap-anywhere">
                    <a href={`tel:${lead.phone}`} className="hover:text-primary hover:underline">{lead.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail aria-hidden="true" className="size-3.5 text-primary" /> Email
                  </dt>
                  <dd className="wrap-anywhere">
                    {lead.email ? (
                      <a href={`mailto:${lead.email}`} className="hover:text-primary hover:underline">{lead.email}</a>
                    ) : "—"}
                  </dd>
                </div>
              </dl>
            </LeadPanel>

            <LeadPanel title="Enquiry details" icon={MessageSquareText}>
              <div className="grid gap-2">
                <h3 className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Layers aria-hidden="true" className="size-3.5 text-primary" /> Service
                </h3>
                <p className="font-semibold wrap-anywhere">
                  {serviceName(lead, services.names) || (services.loading ? "Loading…" : id ? "Unavailable" : "—")}
                </p>
                {services.failed && (
                  <LeadLoadError message="Could not load the service name." retry={services.retry} />
                )}
              </div>
              <div className="grid gap-2 border-t pt-5">
                <h3 className="text-xs text-muted-foreground">Message</h3>
                <p className="text-sm leading-6 whitespace-pre-wrap wrap-anywhere">{lead.message || "—"}</p>
              </div>
            </LeadPanel>
          </div>

          <section className="rounded-xl border bg-card text-sm text-card-foreground">
            <dl className="grid gap-4 p-5 @min-[32rem]/main:grid-cols-2">
              {([["Created at", lead.created_at], ["Updated at", lead.updated_at]] as const).map(([label, value]) => (
                <div key={label} className="grid gap-1.5">
                  <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock3 className="size-3.5 text-primary" aria-hidden="true" /> {label}
                  </dt>
                  <dd><LeadTime value={value} /></dd>
                </div>
              ))}
            </dl>
            <details className="group border-t">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 font-semibold hover:text-primary">
                Submission details
                <ChevronDown aria-hidden="true" className="size-4 text-primary group-open:rotate-180" />
              </summary>
              <dl className="grid gap-4 px-5 pb-5 wrap-anywhere @min-[40rem]/main:grid-cols-[1fr_2fr_4fr] [&_dt]:mb-1.5 [&_dt]:text-xs [&_dt]:text-muted-foreground">
                <div><dt>Lead ID</dt><dd>{lead.id}</dd></div>
                <div><dt>IP address</dt><dd>{lead.ip_address || "—"}</dd></div>
                <div><dt>User agent</dt><dd>{lead.user_agent || "—"}</dd></div>
              </dl>
            </details>
          </section>
        </>
      )}
    </LeadRecordLayout>
  );
}
