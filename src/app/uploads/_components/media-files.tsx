import Link from "next/link";

import { MediaPreview } from "@/components/refine-ui/layout/media-preview";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { cn } from "@/lib/utils";
import { type MediaFile, fileType, previewItem, uploader } from "./media";
import { MediaActions } from "./media-actions";

export const mediaColumns = "grid min-w-0 gap-[18px] @min-[36rem]/main:grid-cols-2 @min-[60rem]/main:grid-cols-3 @min-[84rem]/main:grid-cols-4";

export function MediaFiles({ records, list }: { records: MediaFile[]; list: boolean }) {
  const previews = records.map(previewItem);

  return (
    <ul className={list ? "min-w-0 divide-y overflow-hidden rounded-xl border bg-card" : mediaColumns}>
      {records.map((file, index) => {
        const name = file.file_name || "Untitled file";
        return (
          <li key={file.id} className={cn("min-w-0 text-card-foreground", list
            ? "flex items-center gap-3 py-3 pr-1 pl-3 hover:bg-muted/40 @min-[40rem]/main:gap-4 @min-[40rem]/main:px-5"
            : "overflow-hidden rounded-xl border bg-card")}>
            <MediaPreview resource="uploads" records={previews} index={index} thumbnail={list} />
            <div className={cn("flex min-w-0 flex-1 items-center", !list && "gap-1 py-3 pr-2 pl-4")}>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold">
                  <Link href={`/uploads/show/${file.id}`} title={name} className="block truncate hover:underline">{name}</Link>
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="max-w-full truncate rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {fileType(file.file_type)}
                  </span>
                  <span className="sr-only">Uploaded </span><RecordTime value={file.created_at} dateOnly />
                </div>
              </div>
              {list && (
                <span className="hidden w-[32%] truncate px-4 text-[13px] text-muted-foreground @min-[40rem]/main:block">
                  <span className="sr-only">Uploaded by </span>{uploader(file)}
                </span>
              )}
              <MediaActions file={file} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
