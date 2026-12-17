"use client";

import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

type RestoreButtonProps = {
  onRestore: () => void;
  isPending?: boolean;
};

export function RestoreButton({
  onRestore,
  isPending = false,
}: RestoreButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      type="button"
      onClick={onRestore}
      disabled={isPending}
      aria-busy={isPending}
    >
      <RotateCcw aria-hidden="true" className={isPending ? "animate-spin" : undefined} />
      {isPending ? "Restoring..." : "Restore"}
    </Button>
  );
}
