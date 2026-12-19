import { cn } from "@/lib/utils";
import type { PageSummary } from "./page-data";

export function PageStatus({ value }: { value: PageSummary["is_published"] }) {
  const published = Number(value) === 1;
  return (
    <span className={cn(
      "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
      published
        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        : "bg-muted text-muted-foreground",
    )}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {published ? "Published" : "Draft"}
    </span>
  );
}
