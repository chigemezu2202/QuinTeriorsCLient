"use client";

import { useShow } from "@refinedev/core";
import { ImageIcon } from "lucide-react";
import type { ReactNode } from "react";

import { MediaPreview } from "@/components/refine-ui/layout/media-preview";
import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { type MediaFile, mediaError, previewItem } from "./media";

export function FileRecord({ action, children }: {
  action: "edit" | "show";
  children: (file: MediaFile) => ReactNode;
}) {
  const { result: file, query } = useShow<MediaFile>({
    resource: "uploads",
    queryOptions: { retry: false, refetchOnWindowFocus: action === "show" },
    errorNotification: false,
  });

  return (
    <RecordLayout resource="uploads" label="file" action={action} title={action === "edit" ? "Rename file" : "File details"} editLabel="Rename">
      {query.isError ? (
        <RecordLoadError message={mediaError(query.error)} retry={query.refetch} />
      ) : !file ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm">Loading file…</p>
      ) : (
        <div className="grid min-w-0 items-start gap-[18px] @min-[50rem]/main:grid-cols-[minmax(0,1.4fr)_minmax(20rem,1fr)]">
          <RecordPanel title="Preview" icon={ImageIcon}>
            <MediaPreview resource="uploads" records={[previewItem(file)]} index={0} detail />
          </RecordPanel>
          {children(file)}
        </div>
      )}
    </RecordLayout>
  );
}
