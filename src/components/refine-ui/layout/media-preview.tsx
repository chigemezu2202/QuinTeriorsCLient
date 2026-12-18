import { ChevronLeft, ChevronRight, Expand, ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { imageSource } from "@/lib/image-source";
import { cn } from "@/lib/utils";

export type PreviewItem = {
  id: number;
  title: string | null;
  image_url: string | null;
  category: string | null;
};

function Photo({ item, cover = false, thumbnail = false }: { item: PreviewItem; cover?: boolean; thumbnail?: boolean }) {
  const src = imageSource(item.image_url);
  const [failed, setFailed] = useState<string>();
  if (!src || failed === src) {
    return (
      <span className="grid justify-items-center gap-2 text-sm text-muted-foreground">
        <ImageOff aria-hidden="true" className="size-7 text-primary" strokeWidth={1.5} />
        {!thumbnail && (item.image_url ? "Preview unavailable" : "No image added")}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={item.title?.trim() || "Image"}
      fill
      unoptimized
      referrerPolicy="no-referrer"
      className={cover ? "object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]" : "object-contain"}
      onError={() => setFailed(src)}
    />
  );
}

export function MediaPreview({ records, index, detail = false, thumbnail = false, resource = "gallery" }: {
  resource?: "gallery" | "uploads";
  thumbnail?: boolean;
  records: PreviewItem[];
  index: number;
  detail?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<number>();
  const opener = records[index];
  const selected = records.findIndex((record) => record.id === selectedId);
  const active = selected < 0 ? index : selected;
  const item = records[active];
  const canBrowse = records.length > 1;

  function step(direction: number) {
    setSelectedId(records[(active + direction + records.length) % records.length].id);
  }

  return (
    <Dialog onOpenChange={(open) => setSelectedId(open ? opener.id : undefined)}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Preview ${opener.title?.trim() || "image"}`}
          className={cn(
            "group relative grid w-full cursor-zoom-in place-items-center overflow-hidden bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring",
            detail ? "aspect-[4/3] max-h-[60dvh] rounded-lg" : thumbnail ? "size-14 shrink-0 rounded-lg" : "aspect-[3/2] border-b",
          )}
        >
          <Photo item={opener} cover={!detail} thumbnail={thumbnail} />
          {!thumbnail && (
            <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-black/55 text-white group-hover:bg-black/75">
              <Expand className="size-4" aria-hidden="true" />
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[94dvh] max-w-[calc(100%-1.5rem)] gap-3 overflow-y-auto rounded-xl bg-card p-3 text-card-foreground sm:max-w-[min(68rem,94vw)] sm:p-5"
        onKeyDown={(event) => {
          if (!canBrowse || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div aria-live="polite" className="min-w-0 pr-9">
          <DialogTitle className="line-clamp-2 leading-6 wrap-anywhere">{item.title || "Untitled image"}</DialogTitle>
          <DialogDescription className="mt-1 truncate">
            {canBrowse && `${active + 1} of ${records.length} on this page · `}{item.category || "Uncategorized"}
          </DialogDescription>
        </div>
        <div className="relative grid h-[min(65dvh,70vw)] min-h-36 place-items-center overflow-hidden rounded-lg bg-muted">
          <Photo item={item} />
        </div>
        {!detail && (
          <div className="flex items-center justify-between gap-2">
            {canBrowse && (
              <Button variant="outline" size="icon" className="size-11" aria-label="Previous image" onClick={() => step(-1)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
            )}
            <Button asChild variant="outline" className="h-11">
              <Link href={`/${resource}/show/${item.id}`}>View details</Link>
            </Button>
            {canBrowse && (
              <Button variant="outline" size="icon" className="size-11" aria-label="Next image" onClick={() => step(1)}>
                <ChevronRight aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
