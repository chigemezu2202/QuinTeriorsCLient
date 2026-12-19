"use client";

import { useShow } from "@refinedev/core";
import { Clock3, FileText, Search } from "lucide-react";

import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type SitePage, pageError } from "../../_components/page-data";
import { PageStatus } from "../../_components/page-status";

export default function PagesShow() {
  const { result: record, query } = useShow<SitePage>({
    resource: "pages",
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return (
    <RecordLayout resource="pages" label="page" action="show">
      {query.isError ? (
        <RecordLoadError message={pageError(query.error)} retry={query.refetch} />
      ) : !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading page…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[48rem]/main:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
          <RecordPanel title="Page content" icon={FileText}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 basis-44">
                <h3 className="font-serif text-[28px] leading-tight wrap-anywhere">{record.title}</h3>
                <p className="mt-2 text-sm wrap-anywhere text-muted-foreground">/{record.slug}</p>
              </div>
              <PageStatus value={record.is_published} />
            </div>
            <div className="border-t pt-5 text-[15px] leading-7 whitespace-pre-wrap wrap-anywhere">
              {record.content || <span className="text-muted-foreground">No content yet</span>}
            </div>
          </RecordPanel>
          <div className="grid min-w-0 gap-[18px]">
            <RecordPanel title="Search appearance" icon={Search}>
              <dl className="grid min-w-0 gap-4 text-sm wrap-anywhere">
                <div>
                  <dt className="mb-1.5 text-xs text-muted-foreground">Meta title</dt>
                  <dd>{record.meta_title || "Not set"}</dd>
                </div>
                <div>
                  <dt className="mb-1.5 text-xs text-muted-foreground">Meta description</dt>
                  <dd className="leading-6 whitespace-pre-wrap">{record.meta_description || "Not set"}</dd>
                </div>
              </dl>
            </RecordPanel>
            <RecordPanel title="Activity" icon={Clock3}>
              <dl className="flex flex-wrap gap-x-6 gap-y-4 text-sm">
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
        </div>
      )}
    </RecordLayout>
  );
}
