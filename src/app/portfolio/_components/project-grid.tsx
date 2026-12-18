import { useDelete, useInvalidate } from "@refinedev/core";
import Link from "next/link";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { FeaturedBadge } from "@/components/refine-ui/layout/workspace-indicators";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Project, projectErrorNotification } from "./project";
import { ProjectImages } from "./project-images";

export const projectColumns = "grid min-w-0 gap-[18px] @min-[38rem]/main:grid-cols-2 @min-[62rem]/main:grid-cols-3";

function ProjectActions({ id, title }: Pick<Project, "id" | "title">) {
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });

  function remove() {
    mutate({
      resource: "portfolio",
      id,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Project deleted" },
      errorNotification: projectErrorNotification,
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "portfolio", invalidates: ["all"] });
      },
    });
  }

  return (
    <WorkspaceActions
      resource="portfolio"
      id={id}
      label="project"
      name={title?.trim() || "this project"}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription="This removes the project from your portfolio. Its uploaded images will be kept."
    />
  );
}

export function ProjectGrid({ records }: { records: Project[] }) {
  return (
    <ul className={projectColumns}>
      {records.map((project) => {
        const title = project.title?.trim() || "Untitled project";
        return (
          <li key={project.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground">
            <Link href={`/portfolio/show/${project.id}`} className="group flex flex-1 flex-col focus-visible:inset-ring-2 focus-visible:inset-ring-ring">
              <ProjectImages project={project} compact />
              <div className="grid gap-2 px-4 py-4 @min-[40rem]/main:px-5">
                <div className="flex min-w-0 items-center justify-between gap-2.5">
                  <span className="truncate text-xs font-medium text-primary">{project.category || "Uncategorized"}</span>
                  <FeaturedBadge featured={Number(project.is_featured) === 1} />
                </div>
                <h2 className="line-clamp-2 text-[17px] leading-6 font-semibold wrap-anywhere group-hover:underline">{title}</h2>
                {project.description && (
                  <p className="line-clamp-2 text-[13px] leading-5 wrap-anywhere text-muted-foreground">{project.description}</p>
                )}
              </div>
            </Link>
            <div className="mx-4 pb-2 @min-[40rem]/main:mx-5 @min-[40rem]/main:flex @min-[40rem]/main:items-center @min-[40rem]/main:justify-between @min-[40rem]/main:border-t @min-[40rem]/main:py-2">
              <span className="text-xs text-muted-foreground">
                <span className="@min-[40rem]/main:sr-only">Created </span>
                <RecordTime value={project.created_at} dateOnly />
              </span>
              <ProjectActions id={project.id} title={project.title} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
