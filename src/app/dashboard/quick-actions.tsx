import { useApiUrl, useCustomMutation, type HttpError } from "@refinedev/core";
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

type UploadResponse = { data: { file_url: string } };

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
  const apiUrl = useApiUrl();
  const { mutate, mutation } = useCustomMutation<UploadResponse, HttpError, FormData>();
  const [error, setError] = useState("");

  function upload(event: FormEvent<HTMLFormElement>) {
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
    mutate({
      url: `${apiUrl}/upload/image`,
      method: "post",
      values,
      errorNotification: false,
    });
  }

  if (mutation.isSuccess) {
    const response = mutation.data.data;
    const path = response.data?.file_url;
    const url = path?.startsWith("/uploads/") ? new URL(path, apiUrl) : null;
    return (
      <p role="status" className="text-sm">
        Image uploaded.{" "}
        {url && (
          <a className="text-primary underline" href={url.href} target="_blank" rel="noreferrer">
            View image
          </a>
        )}
      </p>
    );
  }

  return (
    <form onSubmit={upload} className="grid min-w-0 gap-4">
      <Input
        name="image"
        type="file"
        accept="image/*"
        aria-label="Image"
        required
        disabled={mutation.isPending}
        onChange={() => { setError(""); mutation.reset(); }}
      />
      {(error || mutation.isError) && (
        <p role="alert" className="text-sm text-destructive">
          {error || "Could not upload this image. Please try again."}
        </p>
      )}
      <Button disabled={mutation.isPending} type="submit">
        {mutation.isPending ? "Uploading…" : "Upload image"}
      </Button>
    </form>
  );
}
