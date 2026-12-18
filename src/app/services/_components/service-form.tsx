"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, ImageIcon, Layers, Plus, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type Service, isFeatured, serviceErrorMessage, serviceErrorNotification } from "./service";
import { ImagePreview } from "./service-display";

const schema = z.object({
  name: z.string().trim().min(1, "Enter a service name.").max(255),
  slug: z.string().trim().min(1, "Enter a unique slug.").max(255),
  description: z.string().nullish(),
  image_url: z.string().trim().refine(
    (url) => !url || z.string().url().safeParse(url).success,
    "Enter a valid image URL.",
  ).nullish(),
  is_featured: z.union([z.boolean(), z.literal(0), z.literal(1)]),
});

type Values = z.infer<typeof schema>;

export function ServiceForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<Service, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", description: "", image_url: "", is_featured: false },
    refineCoreProps: {
      resource: "services",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Service updated" : "Service created" },
      errorNotification: serviceErrorNotification,
      onMutationError: (error) => {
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

  const service = query?.data?.data;
  const submitting = form.formState.isSubmitting;
  const image = form.watch("image_url");

  async function onSubmit(values: Values) {
    if (formLoading || (editing && !service)) return;
    // The API rejects null and empty image URLs. Omitting the field preserves it on PUT.
    if (service?.image_url && !values.image_url) {
      form.setError("image_url", { message: "Keep the current image URL or enter a replacement." });
      return;
    }
    const payload: Values = {
      name: values.name,
      slug: values.slug,
      is_featured: isFeatured(values.is_featured),
    };
    if (values.description || service?.description) payload.description = values.description ?? "";
    if (values.image_url) payload.image_url = values.image_url;

    await onFinish(payload).catch(() => {
      // Refine reports the error and keeps field values available for retry.
    });
  }

  return (
    <RecordLayout resource="services" label="service" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} />
      ) : editing && !service ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading service…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid min-w-0 gap-[18px] @min-[46rem]/main:grid-cols-[1.1fr_0.9fr]">
              <RecordPanel title="Service information" icon={Layers}>
                {(["name", "slug"] as const).map((name) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {name === "name" ? "Service name" : "Slug"} <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            required
                            maxLength={255}
                            placeholder={name === "name" ? "Residential design" : "residential-design"}
                            className="h-11 rounded-lg shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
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
                          placeholder="Describe what this service includes"
                          className="min-h-[152px] resize-y rounded-lg py-3 shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <RecordPanel title="Image and visibility" icon={ImageIcon}>
                <FormField
                  control={form.control}
                  name="image_url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image URL</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} type="url" placeholder="https://…" className="h-11 rounded-lg shadow-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <ImagePreview url={image} />
                <FormField
                  control={form.control}
                  name="is_featured"
                  render={({ field }) => (
                    <FormItem className="grid-cols-[1fr_auto] items-center border-t pt-5">
                      <FormLabel className="flex cursor-pointer items-center gap-2 py-2">
                        <Star aria-hidden="true" className="size-4 text-primary" /> Featured service
                      </FormLabel>
                      <FormControl>
                        <Switch ref={field.ref} name={field.name} checked={isFeatured(field.value)} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                      </FormControl>
                      <FormMessage className="col-span-2" />
                    </FormItem>
                  )}
                />
              </RecordPanel>
            </div>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={submitting} onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" className="h-11 flex-1 rounded-lg has-[>svg]:px-5 @min-[30rem]/main:flex-none" disabled={submitting || formLoading}>
                {editing ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                {editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create service")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
