"use client";

import { useShow } from "@refinedev/core";
import { ArrowUpRight, Clock3, ImageIcon, ListTree } from "lucide-react";

import Link from "next/link";
import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { imageAddress, serviceErrorMessage } from "@/app/services/_components/service";
import { ServiceImage } from "@/app/services/_components/service-display";
import type { ServiceItem } from "../../_components/service-item";

export default function ServiceItemsShow() {
  const { result: item, query } = useShow<ServiceItem>({
    resource: "service-items",
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const image = imageAddress(item?.image_url);

  return (
    <RecordLayout resource="service-items" label="service item" action="show">
      {query.isError ? (
        <RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} />
      ) : !item ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading service item…</p>
      ) : (
        <div className="grid min-w-0 gap-[18px] @min-[46rem]/main:grid-cols-[1.1fr_0.9fr]">
          <RecordPanel title="Item information" icon={ListTree}>
            <h3 className="text-xl font-semibold wrap-anywhere">{item.name || "Untitled item"}</h3>
            <dl className="grid gap-5 text-sm wrap-anywhere [&_dt]:mb-1.5 [&_dt]:text-xs [&_dt]:text-muted-foreground">
              <div>
                <dt>Service</dt>
                <dd>
                  <Link href={`/services/show/${item.service_id}`} className="font-medium text-primary hover:underline">
                    {item.service_name} <ArrowUpRight aria-hidden="true" className="inline size-4" />
                  </Link>
                </dd>
              </div>
              <div className="border-t pt-5">
                <dt>Description</dt>
                <dd className="leading-6 whitespace-pre-wrap">{item.description || "No description added"}</dd>
              </div>
              <div className="grid gap-4 border-t pt-5 @min-[30rem]/main:grid-cols-2">
                {([["Created at", item.created_at], ["Updated at", item.updated_at]] as const).map(([label, value]) => (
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
          <RecordPanel title="Item image" icon={ImageIcon}>
            <ServiceImage url={item.image_url} />
            {item.image_url && (
              <div className="grid gap-1.5 text-sm wrap-anywhere">
                <h3 className="text-xs text-muted-foreground">Image URL</h3>
                {image ? (
                  <a href={image} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {item.image_url} <ArrowUpRight className="inline size-4" aria-hidden="true" />
                  </a>
                ) : item.image_url}
              </div>
            )}
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
