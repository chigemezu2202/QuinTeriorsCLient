"use client";

import { useShow } from "@refinedev/core";
import { ArrowUpRight, Clock3, ImageIcon, Layers } from "lucide-react";

import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Service, imageAddress, isFeatured, serviceErrorMessage } from "../../_components/service";
import { FeaturedBadge, ServiceImage } from "../../_components/service-display";

export default function ServicesShow() {
  const { result: service, query } = useShow<Service>({
    resource: "services",
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const image = imageAddress(service?.image_url);

  return (
    <RecordLayout resource="services" label="service" action="show">
      {query.isError ? (
        <RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} />
      ) : !service ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading service…</p>
      ) : (
        <div className="grid min-w-0 gap-[18px] @min-[46rem]/main:grid-cols-[1.1fr_0.9fr]">
          <RecordPanel title="Service information" icon={Layers}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-semibold wrap-anywhere">{service.name}</h3>
              <FeaturedBadge featured={isFeatured(service.is_featured)} />
            </div>
            <dl className="grid gap-5 text-sm wrap-anywhere [&_dt]:mb-1.5 [&_dt]:text-xs [&_dt]:text-muted-foreground">
              <div>
                <dt>Slug</dt>
                <dd>{service.slug}</dd>
              </div>
              <div className="border-t pt-5">
                <dt>Description</dt>
                <dd className="leading-6 whitespace-pre-wrap">{service.description || "No description added"}</dd>
              </div>
              <div className="grid gap-4 border-t pt-5 @min-[30rem]/main:grid-cols-2">
                {([["Created at", service.created_at], ["Updated at", service.updated_at]] as const).map(([label, value]) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2">
                      <Clock3 className="size-3.5 text-primary" aria-hidden="true" /> {label}
                    </dt>
                    <dd><RecordTime value={value} /></dd>
                  </div>
                ))}
              </div>
            </dl>
          </RecordPanel>
          <RecordPanel title="Service image" icon={ImageIcon}>
            <ServiceImage url={service.image_url} />
            {service.image_url && (
              <div className="grid gap-1.5 text-sm wrap-anywhere">
                <h3 className="text-xs text-muted-foreground">Image URL</h3>
                {image ? (
                  <a href={image} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {service.image_url} <ArrowUpRight className="inline size-4" aria-hidden="true" />
                  </a>
                ) : service.image_url}
              </div>
            )}
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
