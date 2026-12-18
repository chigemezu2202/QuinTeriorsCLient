"use client";

import { useNotification, type HttpError } from "@refinedev/core";
import { ImagePlus, ScanEye, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { ImagePreview, imageInputSchema, useImageUpload } from "@/components/refine-ui/forms/image-input";
import { RecordLayout, RecordPanel, recordGrid } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fileType, mediaError } from "../_components/media";

export default function UploadCreate() {
  const router = useRouter();
  const { open } = useNotification();
  const { uploadFile, uploading } = useImageUpload();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function choose(files: FileList | null) {
    if (uploading || !files?.length) return;
    const candidate = files[0];
    const check = imageInputSchema.safeParse(candidate);
    if (files.length !== 1 || !check.success || candidate.name.length > 255) {
      setFile(null);
      setError(files.length !== 1 ? "Choose one image at a time." :
        !check.success ? check.error.issues[0].message : "Shorten the file name to 255 characters or fewer.");
      return;
    }
    setError("");
    setFile(candidate);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading || !file) return;
    setError("");
    try {
      const result = await uploadFile(file);
      open?.({ type: "success", message: "Image added to the media library" });
      router.replace(`/uploads/show/${result.id}`);
    } catch (error) {
      setError(mediaError(error as HttpError));
    }
  }

  return (
    <RecordLayout resource="uploads" label="file" action="create" title="Upload image">
      <form onSubmit={submit} className="grid min-w-0 gap-5">
        <div className={recordGrid}>
          <RecordPanel title="Choose an image" icon={ImagePlus}>
            <input
              ref={input} type="file" name="image" aria-label="Image file" hidden disabled={uploading}
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={(event) => { choose(event.target.files); event.target.value = ""; }}
            />
            <button
              type="button" disabled={uploading} onClick={() => input.current?.click()}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); choose(event.dataTransfer.files); }}
              className={cn(
                "flex min-h-44 w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-5 text-center transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                dragging ? "border-primary bg-secondary" : "border-input bg-muted/50",
              )}
            >
              <span className="pointer-events-none grid size-11 place-items-center rounded-full bg-secondary text-primary">
                <Upload aria-hidden="true" className="size-5" />
              </span>
              <span className="pointer-events-none text-sm font-semibold text-primary">{file ? "Choose another image" : "Choose a file"}</span>
              <span className="pointer-events-none text-[13px] text-muted-foreground">or drag and drop an image here</span>
            </button>
            <p className="text-[13px] leading-5 text-muted-foreground">JPG, PNG, WebP, AVIF or GIF · Up to 5 MB</p>
            {file && (
              <div className="flex min-w-0 items-center justify-between gap-2 border-t pt-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium wrap-anywhere">{file.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {fileType(file.type)} · {file.size >= 1048576 ? `${(file.size / 1048576).toFixed(2)} MB` : `${Math.ceil(file.size / 1024)} KB`}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label="Clear selection" disabled={uploading}
                  onClick={() => { setFile(null); setError(""); }}><X aria-hidden="true" /></Button>
              </div>
            )}
            {error && !file && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </RecordPanel>
          <RecordPanel title="Preview" icon={ScanEye}>
            <ImagePreview value={file} label="Selected image" large />
          </RecordPanel>
        </div>
        {error && file && <p role="alert" className="rounded-lg border bg-card p-4 text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2.5">
          <Button type="button" className="h-11 rounded-lg" variant="outline" onClick={() => router.back()} disabled={uploading}>Cancel</Button>
          <Button type="submit" className="h-11 flex-1 rounded-lg @min-[30rem]/main:flex-none" disabled={!file || uploading}>
            <Upload aria-hidden="true" /> {uploading ? "Uploading…" : "Upload image"}
          </Button>
        </div>
      </form>
    </RecordLayout>
  );
}
