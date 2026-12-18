import Link from "next/link";

import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Service, isFeatured } from "./service";
import { ServiceActions } from "./service-actions";
import { FeaturedBadge, ServiceImage } from "./service-display";

const columns = "@min-[40rem]/main:grid-cols-[minmax(0,1fr)_6rem_6.5rem_6.75rem] @min-[54rem]/main:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_6.5rem_6.75rem_6.75rem]";

export function ServiceRows({ services }: { services: Service[] }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden min-h-11 items-center gap-4 border-t bg-muted px-5 text-xs text-muted-foreground @min-[40rem]/main:grid ${columns}`}>
        <span>Service</span>
        <span className="hidden @min-[54rem]/main:block">Description</span>
        <span>Placement</span>
        <span>Created at</span>
        <span className="text-center">Actions</span>
      </div>
      <ul>
        {services.map((service) => (
          <li
            key={service.id}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 border-t px-4 pt-4 pb-2 text-[13px] text-muted-foreground hover:bg-muted/50 @min-[40rem]/main:gap-4 @min-[40rem]/main:px-5 @min-[40rem]/main:py-3.5 ${columns}`}
          >
            <Link href={`/services/show/${service.id}`} className="group flex min-w-0 items-center gap-3">
              <ServiceImage url={service.image_url} compact />
              <div className="grid min-w-0 gap-1">
                <h2 className="line-clamp-2 text-sm font-semibold wrap-anywhere text-card-foreground group-hover:underline">{service.name}</h2>
                <span className="truncate text-xs" title={service.slug}>{service.slug}</span>
              </div>
            </Link>
            <p className="col-span-2 row-start-2 line-clamp-2 leading-5 wrap-anywhere @min-[40rem]/main:col-span-1 @min-[40rem]/main:hidden @min-[54rem]/main:row-auto @min-[54rem]/main:line-clamp-2">
              {service.description || "—"}
            </p>
            <FeaturedBadge featured={isFeatured(service.is_featured)} />
            <div className="col-span-2 flex justify-between text-xs @min-[40rem]/main:col-span-1 @min-[40rem]/main:text-[13px]">
              <span className="@min-[40rem]/main:sr-only">Created at</span>
              <RecordTime value={service.created_at} dateOnly />
            </div>
            <ServiceActions resource="services" id={service.id} name={service.name} />
          </li>
        ))}
      </ul>
    </>
  );
}
