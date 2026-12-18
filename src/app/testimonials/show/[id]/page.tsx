"use client";

import { useShow } from "@refinedev/core";
import { Clock3, MessageSquareQuote } from "lucide-react";

import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Testimonial, testimonialError } from "../../_components/testimonial";
import { TestimonialCard } from "../../_components/testimonial-display";

export default function TestimonialsShow() {
  const { result: record, query } = useShow<Testimonial>({
    resource: "testimonials",
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return (
    <RecordLayout resource="testimonials" label="testimonial" action="show">
      {query.isError ? (
        <RecordLoadError message={testimonialError(query.error)} retry={query.refetch} />
      ) : !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading testimonial…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[42rem]/main:grid-cols-[minmax(0,1fr)_minmax(15rem,30%)]">
          <RecordPanel title="Client feedback" icon={MessageSquareQuote}>
            <TestimonialCard {...record} />
          </RecordPanel>
          <RecordPanel title="Activity" icon={Clock3}>
            <dl className="grid gap-4 text-sm @min-[30rem]/main:grid-cols-2 @min-[42rem]/main:grid-cols-1">
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Created at</dt>
                <dd><RecordTime value={record.created_at} /></dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Updated at</dt>
                <dd><RecordTime value={record.updated_at} /></dd>
              </div>
            </dl>
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
