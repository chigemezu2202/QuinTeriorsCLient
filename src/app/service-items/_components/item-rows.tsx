import Link from "next/link";

import { ServiceActions } from "@/app/services/_components/service-actions";
import { ServiceImage } from "@/app/services/_components/service-display";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import type { ServiceItem } from "./service-item";

const columns = "@min-[40rem]/main:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6.5rem_6.75rem] @min-[56rem]/main:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.3fr)_6.5rem_6.75rem]";

export function ItemRows({ items }: { items: ServiceItem[] }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden min-h-11 items-center gap-4 border-t bg-muted px-5 text-xs text-muted-foreground @min-[40rem]/main:grid ${columns}`}>
        <span>Item</span>
        <span>Service</span>
        <span className="hidden @min-[56rem]/main:block">Description</span>
        <span>Created at</span>
        <span className="text-center">Actions</span>
      </div>
      <ul>
        {items.map((item) => {
          const name = item.name || "Untitled item";
          return (
            <li
              key={item.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 border-t px-4 pt-4 pb-2 text-[13px] text-muted-foreground hover:bg-muted/50 @min-[40rem]/main:gap-4 @min-[40rem]/main:px-5 @min-[40rem]/main:py-3.5 ${columns}`}
            >
              <Link href={`/service-items/show/${item.id}`} className="group col-span-2 flex min-w-0 items-center gap-3 @min-[40rem]/main:col-span-1">
                <ServiceImage url={item.image_url} compact />
                <h2 className="line-clamp-2 text-sm font-semibold wrap-anywhere text-card-foreground group-hover:underline">{name}</h2>
              </Link>
              <Link
                href={`/services/show/${item.service_id}`}
                className="w-fit max-w-full truncate rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:underline"
                title={item.service_name}
              >
                <span className="sr-only">Service </span>{item.service_name}
              </Link>
              <p className="col-span-2 row-start-3 line-clamp-2 leading-5 wrap-anywhere @min-[40rem]/main:hidden @min-[56rem]/main:col-span-1 @min-[56rem]/main:row-auto @min-[56rem]/main:line-clamp-2">
                {item.description || "—"}
              </p>
              <div className="text-xs @min-[40rem]/main:text-[13px]">
                <span className="sr-only">Created at </span>
                <RecordTime value={item.created_at} dateOnly />
              </div>
              <ServiceActions resource="service-items" id={item.id} name={name} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
