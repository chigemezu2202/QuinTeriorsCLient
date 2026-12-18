"use client";

import { useShow } from "@refinedev/core";
import { ArrowUpRight, Images, NotebookText } from "lucide-react";

import { RecordLayout, RecordLoadError, RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { imageSource } from "@/lib/image-source";
import { type GalleryItem, galleryError } from "../../_components/gallery";
import { GalleryPreview } from "../../_components/gallery-preview";

export default function GalleryShow() {
  const { result: item, query } = useShow<GalleryItem>({
    resource: "gallery",
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const src = imageSource(item?.image_url);

  return (
    <RecordLayout resource="gallery" label="image" action="show">
      {query.isError ? (
        <RecordLoadError message={galleryError(query.error)} retry={query.refetch} />
      ) : !item ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading image…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[52rem]/main:grid-cols-[minmax(0,1fr)_minmax(17rem,32%)]">
          <RecordPanel title="Gallery image" icon={Images}>
            <GalleryPreview records={[item]} index={0} detail />
            {src && (
              <a className="inline-flex items-center gap-1.5 justify-self-start text-sm font-medium text-primary hover:underline"
                href={src} target="_blank" rel="noreferrer">
                Open original <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </RecordPanel>
          <RecordPanel title="Information" icon={NotebookText}>
            <h3 className="font-serif text-2xl leading-tight wrap-anywhere">{item.title?.trim() || "Untitled image"}</h3>
            <dl className="grid gap-4 text-sm">
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Category</dt>
                <dd className="font-medium wrap-anywhere text-primary">{item.category || "Uncategorized"}</dd>
              </div>
              <div className="border-t pt-4">
                <dt className="mb-1.5 text-xs text-muted-foreground">Created at</dt>
                <dd><RecordTime value={item.created_at} /></dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Updated at</dt>
                <dd><RecordTime value={item.updated_at} /></dd>
              </div>
            </dl>
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
