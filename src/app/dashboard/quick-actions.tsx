import { useImageUpload } from "@/components/refine-ui/forms/image-input";
import { imageSource } from "@/lib/image-source";
import { ChevronRight, FilePenLine, GalleryHorizontal, MessageSquareQuote, Upload } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const actions = [
  { label: "Add project", icon: GalleryHorizontal, href: "/portfolio/create" },
  { label: "Upload media", icon: Upload, href: null },
  { label: "Edit pages", icon: FilePenLine, href: "/pages" },
  { label: "Add testimonial", icon: MessageSquareQuote, href: "/testimonials/create" },
];

const actionClass = "flex min-h-[62px] w-full items-center gap-3 border-t px-5 text-left text-sm hover:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring focus-visible:outline-none";

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions" className="overflow-hidden rounded-xl border bg-card">
      <h2 id="quick-actions" className="flex h-[62px] items-center px-5 text-[17px] font-semibold">
        Quick actions
      </h2>
      {actions.map(({ icon: Icon, label, href }) => {
        const content = (
          <>
            <Icon className="size-[17px] stroke-[1.8] text-primary" aria-hidden="true" />
            {label}
            <ChevronRight className="ml-auto size-[15px] text-muted-foreground" aria-hidden="true" />
          </>
        );

        return href ? (
          <Link key={label} href={href} className={actionClass}>{content}</Link>
        ) : (
          <Dialog key={label}>
            <DialogTrigger className={actionClass}>{content}</DialogTrigger>
            <UploadDialog />
          </Dialog>
        );
      })}
    </section>
  );
}

function UploadDialog() {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Upload media</DialogTitle>
        <DialogDescription>Choose an image up to 5 MB.</DialogDescription>
      </DialogHeader>
      <UploadForm />
    </DialogContent>
  );
}

function UploadForm() {
  const { upload, uploading } = useImageUpload();
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const file = values.get("image");

    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image no larger than 5 MB.");
      return;
    }

    setError("");
    try {
      setUrl(imageSource(await upload(file)));
    } catch {
      setError("Could not upload this image. Please try again.");
    }
  }

  if (url) {
    return (
      <p role="status" className="text-sm">
        Image uploaded.{" "}
        <a className="text-primary underline" href={url} target="_blank" rel="noreferrer">
          View image
        </a>
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-4">
      <Input
        name="image"
        type="file"
        accept="image/*"
        aria-label="Image"
        required
        disabled={uploading}
        onChange={() => setError("")}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button disabled={uploading} type="submit">
        {uploading ? "Uploading…" : "Upload image"}
      </Button>
    </form>
  );
}
