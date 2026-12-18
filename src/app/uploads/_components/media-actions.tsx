import { useDelete, useInvalidate, useNotification } from "@refinedev/core";
import { ArrowUpRight, Copy, Ellipsis, Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { imageSource } from "@/lib/image-source";
import { type MediaFile, mediaErrorNotification } from "./media";

export function CopyUrl({ file, compact = false }: { file: MediaFile; compact?: boolean }) {
  const { open } = useNotification();
  const [manual, setManual] = useState(false);
  const url = imageSource(file.file_url);

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      open?.({ type: "success", message: "File URL copied" });
    } catch {
      setManual(true);
    }
  }

  return (
    <>
      <Button
        type="button" variant={compact ? "ghost" : "outline"} size={compact ? "icon" : "default"}
        disabled={!url} onClick={copy} className={compact ? "size-10" : "h-11 rounded-lg"}
        title="Copy URL" aria-label={compact ? `Copy URL for ${file.file_name || "file"}` : "Copy URL"}
      >
        <Copy aria-hidden="true" />{!compact && "Copy URL"}
      </Button>
      <Dialog open={manual} onOpenChange={setManual}>
        <DialogContent>
          <DialogTitle>Copy file URL</DialogTitle>
          <DialogDescription>Automatic copying is unavailable. Copy the selected address below.</DialogDescription>
          <Input value={url ?? ""} readOnly aria-label="File URL" onFocus={(event) => event.target.select()} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function MediaActions({ file }: { file: MediaFile }) {
  const [confirm, setConfirm] = useState(false);
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });
  const invalidate = useInvalidate();
  const url = imageSource(file.file_url);
  const name = file.file_name || "this file";

  function remove() {
    mutate({
      resource: "uploads", id: file.id, invalidates: ["all"],
      successNotification: { type: "success", message: "File removed from the media library" },
      errorNotification: mediaErrorNotification,
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "uploads", invalidates: ["all"] });
      },
    });
  }

  return (
    <div className="flex shrink-0 items-center">
      <CopyUrl file={file} compact />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" className="size-10" disabled={mutation.isPending} aria-label={`Actions for ${name}`}>
            <Ellipsis aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem asChild>
            <Link href={`/uploads/show/${file.id}`}><Eye aria-hidden="true" /> View details</Link>
          </DropdownMenuItem>
          {url && (
            <DropdownMenuItem asChild>
              <a href={url} target="_blank" rel="noreferrer"><ArrowUpRight aria-hidden="true" /> Open original</a>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link href={`/uploads/edit/${file.id}`}><Pencil aria-hidden="true" /> Rename</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setConfirm(true)} className="text-destructive focus:text-destructive">
            <Trash2 aria-hidden="true" /> Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="max-h-[30dvh] overflow-y-auto wrap-anywhere">Remove {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This hides the file from the media library. The original file and existing links will keep working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={mutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove file
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
