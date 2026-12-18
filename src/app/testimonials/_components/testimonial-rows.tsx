import { useDelete, useInvalidate } from "@refinedev/core";
import Link from "next/link";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { ClientAvatar, FeaturedBadge } from "@/components/refine-ui/layout/workspace-indicators";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Testimonial, testimonialErrorNotification } from "./testimonial";
import { Stars } from "./testimonial-display";

const columns = "@min-[40rem]/main:grid-cols-[minmax(0,1fr)_6.25rem_6.25rem_6.5rem_6.75rem] @min-[58rem]/main:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_6.25rem_6.25rem_6.5rem_6.75rem]";

function TestimonialActions({ id, name }: Pick<Testimonial, "id" | "name">) {
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });

  function remove() {
    mutate({
      resource: "testimonials",
      id,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Testimonial deleted" },
      errorNotification: testimonialErrorNotification,
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "testimonials", invalidates: ["all"] });
      },
    });
  }

  return (
    <WorkspaceActions
      resource="testimonials"
      id={id}
      label="testimonial"
      name={name ? `${name}’s testimonial` : "this testimonial"}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription="This removes the testimonial from the list and the dashboard total."
    />
  );
}

export function TestimonialRows({ records }: { records: Testimonial[] }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden min-h-11 items-center gap-3 border-t bg-muted px-5 text-xs text-muted-foreground @min-[40rem]/main:grid ${columns}`}>
        <span>Client</span>
        <span className="hidden @min-[58rem]/main:block">Message</span>
        <span>Rating</span>
        <span>Placement</span>
        <span>Created at</span>
        <span className="text-center">Actions</span>
      </div>
      <ul>
        {records.map((record) => {
          const name = record.name?.trim() || "Anonymous";
          return (
            <li
              key={record.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t px-4 pt-4 pb-2 text-[13px] text-muted-foreground hover:bg-muted/50 @min-[40rem]/main:px-5 @min-[40rem]/main:py-4 ${columns}`}
            >
              <Link href={`/testimonials/show/${record.id}`} className="group flex min-w-0 items-center gap-2.5">
                <ClientAvatar name={name} />
                <h2 className="line-clamp-2 text-sm font-semibold wrap-anywhere text-card-foreground group-hover:underline">{name}</h2>
              </Link>
              <p className="col-span-2 row-start-2 line-clamp-3 leading-5 wrap-anywhere @min-[40rem]/main:col-span-full @min-[40rem]/main:line-clamp-2 @min-[58rem]/main:col-span-1 @min-[58rem]/main:row-auto">
                {record.message || "No message provided"}
              </p>
              <div className="col-start-1 row-start-3 flex @min-[40rem]/main:col-auto @min-[40rem]/main:row-auto">
                <Stars rating={record.rating} />
              </div>
              <div className="justify-self-end @min-[40rem]/main:justify-self-start">
                <FeaturedBadge featured={Number(record.is_featured) === 1} />
              </div>
              <div className="justify-self-end text-xs @min-[40rem]/main:justify-self-start @min-[40rem]/main:text-[13px]">
                <span className="sr-only">Created at </span>
                <RecordTime value={record.created_at} dateOnly />
              </div>
              <TestimonialActions id={record.id} name={record.name} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
