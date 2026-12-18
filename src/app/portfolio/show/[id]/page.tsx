"use client";

import { useShow } from "@refinedev/core";
import { GalleryHorizontal, NotebookText } from "lucide-react";

import { FeaturedBadge } from "@/components/refine-ui/layout/workspace-indicators";
import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Project, projectError } from "../../_components/project";
import { ProjectImages } from "../../_components/project-images";

export default function PortfolioShow() {
  const { result: project, query } = useShow<Project>({
    resource: "portfolio",
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return (
    <RecordLayout resource="portfolio" label="project" action="show">
      {query.isError ? (
        <RecordLoadError message={projectError(query.error)} retry={query.refetch} />
      ) : !project ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading project…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[55rem]/main:grid-cols-[minmax(0,1fr)_minmax(18rem,34%)]">
          <RecordPanel title="Before and after" icon={GalleryHorizontal}>
            <ProjectImages project={project} />
          </RecordPanel>
          <RecordPanel title="Project overview" icon={NotebookText}>
            <div className="flex min-w-0 items-center justify-between gap-3">
              <span className="text-sm font-medium wrap-anywhere text-primary">{project.category || "Uncategorized"}</span>
              <FeaturedBadge featured={Number(project.is_featured) === 1} />
            </div>
            <h3 className="font-serif text-2xl leading-tight wrap-anywhere">{project.title?.trim() || "Untitled project"}</h3>
            <p className="text-sm leading-6 whitespace-pre-wrap wrap-anywhere text-muted-foreground">{project.description || "No description provided."}</p>
            <dl className="grid gap-4 border-t pt-5 text-sm @min-[30rem]/main:grid-cols-2 @min-[55rem]/main:grid-cols-1">
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Created at</dt>
                <dd><RecordTime value={project.created_at} /></dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Updated at</dt>
                <dd><RecordTime value={project.updated_at} /></dd>
              </div>
            </dl>
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
