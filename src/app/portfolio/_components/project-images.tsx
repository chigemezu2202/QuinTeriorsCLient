import { ArrowUpRight, GalleryHorizontal, GripVertical, ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { imageSource, type Project } from "./project";

const chip = "absolute top-3 rounded-md bg-black/65 px-2.5 py-1 text-xs font-medium text-white";

export function ProjectImages({ project, compact = false }: {
  project: Pick<Project, "before_image" | "after_image" | "title">;
  compact?: boolean;
}) {
  const before = imageSource(project.before_image);
  const after = imageSource(project.after_image);
  const [failedBefore, setFailedBefore] = useState<string>();
  const [failedAfter, setFailedAfter] = useState<string>();
  const [position, setPosition] = useState(50);
  const hasBefore = before && before !== failedBefore;
  const hasAfter = after && after !== failedAfter;
  const compare = !compact && hasBefore && hasAfter;
  const title = project.title || "Project";
  const unavailable = project.before_image || project.after_image;
  const Icon = unavailable ? ImageOff : GalleryHorizontal;
  const label = compact ? undefined : title;

  return (
    <>
      <div className={cn(
        "relative isolate grid w-full place-items-center overflow-hidden bg-muted text-muted-foreground",
        compact ? "aspect-[2/1] border-b" : "aspect-[4/3] rounded-lg @min-[40rem]/main:aspect-[16/9]",
      )}>
        {hasAfter && (
          <Image src={after} fill unoptimized alt={label ? `${label} after` : ""} referrerPolicy="no-referrer"
            className="object-cover" onError={() => setFailedAfter(after)} />
        )}
        {hasBefore && (
          <div className={cn("absolute overflow-hidden", compact && hasAfter
            ? "bottom-3 left-3 aspect-[4/3] w-1/4 rounded-md border-2 border-white bg-muted shadow-sm"
            : "inset-0")}
            style={compare ? { clipPath: `inset(0 ${100 - position}% 0 0)` } : undefined}>
            <Image src={before} fill unoptimized alt={label ? `${label} before` : ""} referrerPolicy="no-referrer"
              className="object-cover" onError={() => setFailedBefore(before)} />
            {compact && hasAfter && (
              <span className="absolute inset-x-0 bottom-0 bg-black/65 py-0.5 text-center text-[10px] font-medium text-white">Before</span>
            )}
          </div>
        )}
        {!hasBefore && !hasAfter && (
          <div className="grid justify-items-center gap-2 text-sm">
            <Icon aria-hidden="true" className="size-7 text-primary" strokeWidth={1.5} />
            {unavailable ? "Preview unavailable" : "No images yet"}
          </div>
        )}
        {hasBefore && !hasAfter && <span className={cn(chip, "left-3")}>Before</span>}
        {hasAfter && !compact && <span className={cn(chip, "right-3")}>After</span>}
        {compare && (
          <>
            <span className={cn(chip, "left-3")}>Before</span>
            <input type="range" min="0" max="100" value={position}
              aria-label="Compare before and after" aria-valuetext={`${position}% before, ${100 - position}% after`}
              onChange={(event) => setPosition(event.target.valueAsNumber)}
              className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
            <span aria-hidden="true" style={{ left: `${position}%` }}
              className="absolute inset-y-0 grid w-0.5 -translate-x-1/2 place-items-center bg-white shadow-sm">
              <span className="absolute grid size-10 place-items-center rounded-full bg-card text-primary shadow-md">
                <GripVertical className="size-5" />
              </span>
            </span>
            <span className="pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:inset-ring-4 peer-focus-visible:inset-ring-ring" />
          </>
        )}
      </div>
      {!compact && (hasBefore || hasAfter) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-medium text-primary">
          {hasBefore && <a className="inline-flex items-center gap-1 hover:underline" href={before} target="_blank" rel="noreferrer">Open before <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
          {hasAfter && <a className="inline-flex items-center gap-1 hover:underline" href={after} target="_blank" rel="noreferrer">Open after <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
        </div>
      )}
    </>
  );
}
