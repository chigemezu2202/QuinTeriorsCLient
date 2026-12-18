"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, CircleAlert, ImagePlus, NotebookText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { type GalleryItem, galleryError } from "./gallery";
import { ImageInput, imageInputSchema, useImageUpload } from "@/components/refine-ui/forms/image-input";

const schema = z.object({
  title: z.string().trim().min(1, "Enter an image title.").max(255),
  category: z.string().trim().max(100).nullable(),
  image_url: imageInputSchema.refine((value) => !!value, "Choose a file or enter an image URL."),
});

type Values = z.infer<typeof schema>;

export function GalleryForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const { upload, uploading } = useImageUpload();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<GalleryItem, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", category: "", image_url: "" },
    refineCoreProps: {
      resource: "gallery",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Image updated" : "Image added to gallery" },
      errorNotification: false,
      onMutationError: (error) => {
        form.setError("root.server", { type: "server", message: galleryError(error) });
        const details = error.response?.data?.error;
        if (error.response?.status !== 422 || typeof details !== "string") return;
        for (const issue of details.split(/, (?=body\.)/)) {
          const match = /^body\.(\w+) (.+)$/.exec(issue);
          if (match && Object.hasOwn(schema.shape, match[1])) {
            form.setError(match[1] as keyof Values, { type: "server", message: match[2] });
          }
        }
      },
    },
  });

  const record = query?.data?.data;
  const submitting = form.formState.isSubmitting;
  const serverError = form.formState.errors.root?.server?.message;

  async function onSubmit(values: Values) {
    if (formLoading || (editing && !record)) return;
    let image = values.image_url;
    if (image instanceof File) {
      try {
        image = await upload(image);
        // Retry a failed gallery save without uploading the file again.
        form.setValue("image_url", image, { shouldDirty: true });
      } catch {
        form.setError("root.server", { message: "Could not upload this image. Check your connection and try again." });
        return;
      }
    }
    await onFinish({ title: values.title, category: values.category, image_url: image }).catch(() => {
      // onMutationError displays feedback without clearing the user's input.
    });
  }

  return (
    <RecordLayout resource="gallery" label="image" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={galleryError(query.error)} retry={query.refetch} />
      ) : editing && !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading image…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <fieldset disabled={submitting} className="grid min-w-0 items-start gap-[18px] @min-[46rem]/main:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <RecordPanel title="Image information" icon={NotebookText}>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image title <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} required value={field.value ?? ""} maxLength={255} placeholder="e.g. Oak dining room" className="h-11 rounded-lg shadow-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} maxLength={100} placeholder="Kitchen, bedroom, dining…" className="h-11 rounded-lg shadow-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <RecordPanel title="Gallery image" icon={ImagePlus}>
                <p className="text-[13px] leading-5 text-muted-foreground">
                  Choose a JPG, PNG, WebP, AVIF or GIF up to 5 MB, or paste an image URL. Files upload when you save.
                </p>
                <FormField
                  control={form.control}
                  name="image_url"
                  render={({ field }) => (
                    <ImageInput
                      label="Image"
                      required
                      large
                      field={field}
                      onChange={(value) => form.setValue("image_url", value, { shouldDirty: true, shouldValidate: true })}
                    />
                  )}
                />
              </RecordPanel>
            </fieldset>
            {serverError && (
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={submitting} onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" className="h-11 flex-1 rounded-lg has-[>svg]:px-5 @min-[30rem]/main:flex-none" disabled={submitting || formLoading}>
                {editing ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                {uploading ? "Uploading…" : editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Adding…" : "Add image")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
