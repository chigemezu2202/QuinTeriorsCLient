import { useDelete, useInvalidate } from "@refinedev/core";
import Link from "next/link";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type GalleryItem, galleryErrorNotification } from "./gallery";
import { GalleryPreview } from "./gallery-preview";

export const galleryColumns = "grid min-w-0 gap-[18px] @min-[36rem]/main:grid-cols-2 @min-[60rem]/main:grid-cols-3 @min-[84rem]/main:grid-cols-4";

function GalleryActions({ id, title }: Pick<GalleryItem, "id" | "title">) {
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });

  function remove() {
    mutate({
      resource: "gallery",
      id,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Image removed from gallery" },
      errorNotification: galleryErrorNotification,
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "gallery", invalidates: ["all"] });
      },
    });
  }

  return (
    <WorkspaceActions
      resource="gallery"
      id={id}
      label="image"
      name={title?.trim() || "this image"}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription="This removes the image from the gallery. The original file will be kept."
    />
  );
}

export function GalleryGrid({ records }: { records: GalleryItem[] }) {
  return (
    <ul className={galleryColumns}>
      {records.map((item, index) => (
        <li key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground">
          <GalleryPreview records={records} index={index} />
          <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-2 @min-[40rem]/main:px-5">
            <div className="flex min-w-0 items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-primary" title={item.category || undefined}>
                {item.category || "Uncategorized"}
              </span>
              <span className="shrink-0 text-muted-foreground">
                <span className="sr-only">Created </span>
                <RecordTime value={item.created_at} dateOnly />
              </span>
            </div>
            <h2 className="mb-1.5 flex-1 text-[17px] leading-6 font-semibold">
              <Link href={`/gallery/show/${item.id}`} className="line-clamp-2 wrap-anywhere hover:underline">
                {item.title?.trim() || "Untitled image"}
              </Link>
            </h2>
            <div className="@min-[40rem]/main:border-t @min-[40rem]/main:pt-2">
              <GalleryActions id={item.id} title={item.title} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
