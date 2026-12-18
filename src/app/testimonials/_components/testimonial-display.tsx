import { Quote, Star } from "lucide-react";

import { ClientAvatar, FeaturedBadge } from "@/components/refine-ui/layout/workspace-indicators";
import { cn } from "@/lib/utils";
import type { Testimonial } from "./testimonial";

export const ratings = [1, 2, 3, 4, 5];

export function Stars({ rating, className }: { rating?: number | null; className?: string }) {
  if (!rating) return <span className="text-xs text-muted-foreground">Not rated</span>;

  return (
    <span className={cn("inline-flex gap-0.5 text-primary", className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {ratings.map((value) => (
        <Star key={value} aria-hidden="true" className={cn("size-3.5", value <= rating ? "fill-current" : "text-muted-foreground/60")} />
      ))}
    </span>
  );
}

type PreviewProps = Pick<Testimonial, "name" | "message" | "rating" | "is_featured"> & { preview?: boolean };

export function TestimonialCard({ name, message, rating, is_featured, preview }: PreviewProps) {
  const client = name?.trim() || (preview ? "Client name" : "Anonymous");

  return (
    <figure className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Quote aria-hidden="true" className="size-7 text-primary" strokeWidth={1.6} />
        <FeaturedBadge featured={Number(is_featured) === 1} />
      </div>
      <blockquote className="font-serif text-[21px] leading-8 whitespace-pre-wrap wrap-anywhere">
        {message?.trim() || (
          <span className="text-muted-foreground">{preview ? "Your client’s message will appear here." : "No message provided"}</span>
        )}
      </blockquote>
      <figcaption className="flex items-center gap-3 border-t pt-5">
        <ClientAvatar name={client} className="size-11 text-sm" />
        <div className="grid min-w-0 gap-1.5">
          <span className="text-sm font-semibold wrap-anywhere">{client}</span>
          <Stars rating={rating} className="[&>svg]:size-4" />
        </div>
      </figcaption>
    </figure>
  );
}
