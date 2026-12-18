import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ClientAvatar({ name, className }: { name: string; className?: string }) {
  const words = name.trim().split(/\s+/);
  const initials = words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : "");

  return (
    <span
      aria-hidden="true"
      className={cn("grid size-[33px] shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-primary", className)}
    >
      {initials.toUpperCase()}
    </span>
  );
}

export function FeaturedBadge({ featured }: { featured: boolean }) {
  return (
    <Badge variant="outline" className={cn(
      "rounded-full border-0 px-2.5 py-1 font-normal",
      featured ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" : "bg-muted text-muted-foreground",
    )}>
      {featured && <Star aria-hidden="true" className="fill-current" />}
      {featured ? "Featured" : "Standard"}
    </Badge>
  );
}
