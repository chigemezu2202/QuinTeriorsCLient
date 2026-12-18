"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, CircleAlert, GalleryHorizontal, NotebookText, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type Project, projectError } from "./project";
import { ImageInput, imageInputSchema, useImageUpload } from "@/components/refine-ui/forms/image-input";

const schema = z.object({
  title: z.string().trim().min(1, "Enter a project title.").max(255),
  category: z.string().trim().max(100).nullable(),
  description: z.string().trim().refine(
    (value) => new TextEncoder().encode(value).length <= 65535, "Description is too long.",
  ).nullable(),
  before_image: imageInputSchema,
  after_image: imageInputSchema,
  is_featured: z.union([z.boolean(), z.literal(0), z.literal(1)]),
});

type Values = z.infer<typeof schema>;

export function ProjectForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const { upload, uploading } = useImageUpload();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<Project, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", category: "", description: "", before_image: null, after_image: null, is_featured: false },
    refineCoreProps: {
      resource: "portfolio",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Project updated" : "Project created" },
      errorNotification: false,
      onMutationError: (error) => {
        form.setError("root.server", { type: "server", message: projectError(error) });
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
    const body = { ...values, is_featured: Number(values.is_featured) === 1 };
    for (const name of ["before_image", "after_image"] as const) {
      const file = body[name];
      if (!(file instanceof File)) continue;
      try {
        const path = await upload(file);
        // Keep successful uploads when the other image or the project save needs a retry.
        form.setValue(name, path, { shouldDirty: true });
        body[name] = path;
      } catch {
        const label = name === "before_image" ? "before" : "after";
        form.setError("root.server", { message: `Could not upload the ${label} image. Check your connection and try again.` });
        return;
      }
    }
    await onFinish(body).catch(() => {
      // onMutationError displays feedback without clearing the user's input.
    });
  }

  return (
    <RecordLayout resource="portfolio" label="project" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={projectError(query.error)} retry={query.refetch} />
      ) : editing && !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading project…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <fieldset disabled={submitting} className="grid min-w-0 items-start gap-[18px] @min-[46rem]/main:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <RecordPanel title="Project information" icon={NotebookText}>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project title <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} required value={field.value ?? ""} maxLength={255} placeholder="Project title" className="h-11 rounded-lg shadow-none" />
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
                        <Input {...field} value={field.value ?? ""} maxLength={100} placeholder="Residential, commercial…" className="h-11 rounded-lg shadow-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Describe the space and what changed"
                          className="min-h-[136px] resize-y rounded-lg py-3 shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_featured"
                  render={({ field }) => (
                    <FormItem className="grid-cols-[1fr_auto] items-center border-t pt-4">
                      <FormLabel className="cursor-pointer py-2">Featured project</FormLabel>
                      <FormControl>
                        <Switch ref={field.ref} name={field.name} checked={Number(field.value) === 1} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                      </FormControl>
                      <FormMessage className="col-span-2" />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <RecordPanel title="Before and after" icon={GalleryHorizontal}>
                <p className="text-[13px] text-muted-foreground">Choose images up to 5 MB each or paste image URLs. Files upload when you save.</p>
                {(["before_image", "after_image"] as const).map((name) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <ImageInput
                        label={name === "before_image" ? "Before image" : "After image"}
                        field={field}
                        onChange={(value) => form.setValue(name, value, { shouldDirty: true, shouldValidate: true })}
                      />
                    )}
                  />
                ))}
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
                {uploading ? "Uploading…" : editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create project")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
