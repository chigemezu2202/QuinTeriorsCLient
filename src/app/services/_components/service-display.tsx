import { ImageOff, Layers } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { imageAddress } from "./service";

export { FeaturedBadge } from "@/components/refine-ui/layout/workspace-indicators";

export function ServiceImage({ url, compact = false }: { url?: string | null; compact?: boolean }) {
  const src = imageAddress(url);
  const [failed, setFailed] = useState<string>();
  const Icon = url ? ImageOff : Layers;

  return (
    <div className={cn(
      "relative grid shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary text-primary",
      compact ? "size-12" : "aspect-[2/1] w-full",
    )}>
      {src && src !== failed ? (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          className="object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        <div className="grid justify-items-center gap-2">
          <Icon aria-hidden="true" className={compact ? "size-5" : "size-7"} strokeWidth={1.6} />
          {!compact && <span className="text-sm text-muted-foreground">{url ? "Preview unavailable" : "No image added"}</span>}
        </div>
      )}
    </div>
  );
}

export function ImagePreview({ url }: { url?: string | null }) {
  const [preview, setPreview] = useState(url);
  useEffect(() => {
    const timer = setTimeout(() => setPreview(url?.trim()), 400);
    return () => clearTimeout(timer);
  }, [url]);
  return <ServiceImage url={preview} />;
}
