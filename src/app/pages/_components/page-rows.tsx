import { useDelete, useInvalidate } from "@refinedev/core";
import { FileText } from "lucide-react";
import Link from "next/link";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type PageSummary, pageErrorNotification } from "./page-data";
import { PageStatus } from "./page-status";

const columns = "@min-[40rem]/main:grid-cols-[minmax(0,1fr)_7rem_7rem_6.75rem] @min-[55rem]/main:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7.5rem_8rem_6.75rem]";

function PageActions({ id, title }: PageSummary) {
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });

  function remove() {
    mutate({
      resource: "pages",
      id,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Page deleted" },
      errorNotification: pageErrorNotification,
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "pages", invalidates: ["all"] });
      },
    });
  }

  return (
    <WorkspaceActions
      resource="pages"
      id={id}
      label="page"
      name={title}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription="This page will be unpublished and removed from the list. Its slug will stay reserved."
    />
  );
}

export function PageRows({ records }: { records: PageSummary[] }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden min-h-11 items-center gap-3 border-t bg-muted px-5 text-xs text-muted-foreground @min-[40rem]/main:grid ${columns}`}>
        <span>Page</span>
        <span className="hidden @min-[55rem]/main:block">Meta title</span>
        <span>Status</span>
        <span>Last updated</span>
        <span className="text-center">Actions</span>
      </div>
      <ul>
        {records.map((page) => (
          <li
            key={page.id}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t px-4 pt-4 pb-2 text-[13px] text-muted-foreground hover:bg-muted/50 @min-[40rem]/main:px-5 @min-[40rem]/main:py-4 ${columns}`}
          >
            <Link href={`/pages/show/${page.id}`} className="group flex min-w-0 items-center gap-3">
              <span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary @min-[22rem]/main:grid">
                <FileText aria-hidden="true" className="size-[18px]" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <h2 className="line-clamp-2 text-sm font-semibold wrap-anywhere text-card-foreground group-hover:underline">{page.title}</h2>
                <p className="mt-1 truncate text-xs" title={`/${page.slug}`}>/{page.slug}</p>
              </div>
            </Link>
            <p className="hidden leading-5 wrap-anywhere @min-[55rem]/main:line-clamp-2">
              {page.meta_title || "—"}
            </p>
            <div className="justify-self-end @min-[40rem]/main:justify-self-start">
              <PageStatus value={page.is_published} />
            </div>
            <div className="col-span-2 text-xs @min-[40rem]/main:col-span-1 @min-[40rem]/main:text-[13px]">
              <span className="@min-[40rem]/main:sr-only">Updated </span>
              <RecordTime value={page.updated_at} dateOnly />
            </div>
            <PageActions {...page} />
          </li>
        ))}
      </ul>
    </>
  );
}
