"use client";

import { useShow } from "@refinedev/core";
import { Clock3, Mail, Phone } from "lucide-react";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  type Lead, leadErrorMessage, leadErrorNotification, serviceId, serviceName,
} from "../../_components/lead";
import { LeadLoadError, LeadStatusBadge, LeadTime } from "../../_components/lead-display";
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
    <ShowView>
      <ShowViewHeader />
      {query.isError ? (
        <LeadLoadError message={leadErrorMessage(query.error)} retry={query.refetch} />
      ) : !lead ? (
        <p role="status">Loading lead...</p>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-3">
              <CardTitle className="break-words text-xl">{lead.name}</CardTitle>
              <LeadStatusBadge status={lead.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <dl className="grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <dt className="text-muted-foreground">Phone</dt>
                <dd>
                  <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-2 hover:underline">
                    <Phone className="size-4" aria-hidden="true" />{lead.phone}
                  </a>
                </dd>
              </div>
              <div className="min-w-0 space-y-1">
                <dt className="text-muted-foreground">Email</dt>
                <dd>
                  {lead.email ? (
                    <a href={`mailto:${lead.email}`} className="flex items-center gap-2 break-all hover:underline">
                      <Mail className="size-4 shrink-0" aria-hidden="true" />{lead.email}
                    </a>
                  ) : "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Service</dt>
                <dd className="break-words">
                  {serviceName(lead, services.names) ||
                    (services.loading ? "Loading..." : id ? "Unavailable" : "—")}
                </dd>
              </div>
            </dl>
            {services.failed && (
              <LeadLoadError message="Could not load the service name." retry={services.retry} />
            )}
            <Separator />
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Message</h3>
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{lead.message || "—"}</p>
            </div>
            <Separator />
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock3 className="size-4" aria-hidden="true" />Created At
                </dt>
                <dd><LeadTime value={lead.created_at} /></dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Updated At</dt>
                <dd><LeadTime value={lead.updated_at} /></dd>
              </div>
            </dl>
            <details className="rounded-md border px-4 py-3 text-sm">
              <summary className="cursor-pointer font-medium">Submission details</summary>
              <dl className="mt-3 grid gap-3 break-words">
                <div><dt className="text-muted-foreground">Lead ID</dt><dd>{lead.id}</dd></div>
                <div><dt className="text-muted-foreground">IP address</dt><dd>{lead.ip_address || "—"}</dd></div>
                <div><dt className="text-muted-foreground">User agent</dt><dd>{lead.user_agent || "—"}</dd></div>
              </dl>
            </details>
          </CardContent>
        </Card>
      )}
    </ShowView>
  );
}
