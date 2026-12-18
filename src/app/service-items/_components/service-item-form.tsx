"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, ImageIcon, ListTree, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { imageAddress, serviceErrorMessage, serviceErrorNotification } from "@/app/services/_components/service";
import { ImagePreview } from "@/app/services/_components/service-display";
import { useServiceOptions } from "@/app/services/_components/use-service-options";
import type { ServiceItem } from "./service-item";

const schema = z.object({
  name: z.string().trim().min(1, "Enter an item name.").max(255),
  service_id: z.coerce.number().int().positive("Select a service."),
  description: z.string().trim().nullish(),
  image_url: z.string().trim().refine(
    (url) => !url || Boolean(imageAddress(url)),
    "Enter an HTTP or HTTPS image URL.",
  ).nullish(),
});

type Values = z.infer<typeof schema>;

export function ServiceItemForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const services = useServiceOptions();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<ServiceItem, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", service_id: 0, description: "", image_url: "" },
    refineCoreProps: {
      resource: "service-items",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Service item updated" : "Service item created" },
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

  const item = query?.data?.data;
  const selected = form.watch("service_id");
  const unavailable = !!selected && !services.names.has(String(selected));
  const submitting = form.formState.isSubmitting;
  const noServices = !services.names.size && !services.loading && !services.failed;
  const blocked = formLoading || submitting || !services.names.size || unavailable;

  async function onSubmit(values: Values) {
    if (blocked || (editing && !item)) return;
    await onFinish({
      name: values.name,
      service_id: values.service_id,
      description: values.description || null,
      image_url: values.image_url || null,
    }).catch(() => {
      // Refine reports the error and keeps the form available for retry.
    });
  }

  return (
    <RecordLayout resource="service-items" label="service item" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} />
      ) : editing && !item ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading service item…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid min-w-0 gap-[18px] @min-[46rem]/main:grid-cols-[1.1fr_0.9fr]">
              <RecordPanel title="Item information" icon={ListTree}>
                <FormField
                  control={form.control}
                  name="service_id"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel>Service <span className="text-destructive">*</span></FormLabel>
                      <Select
                        value={field.value ? String(field.value) : ""}
                        onValueChange={(value) => { if (value) field.onChange(Number(value)); }}
                        disabled={!services.names.size}
                      >
                        <FormControl>
                          <SelectTrigger ref={field.ref} className="w-full min-w-0 rounded-lg shadow-none data-[size=default]:h-11 [&>span]:truncate">
                            <SelectValue placeholder={services.loading ? "Loading services…" : "Select a service"}>
                              {services.names.get(String(field.value)) || (unavailable && (services.loading ? "Loading service…" : "Unavailable"))}
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.from(services.names, ([id, name]) => (
                            <SelectItem key={id} value={id}>{name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                      {services.failed ? (
                        <RecordLoadError message="Could not load all services." retry={services.retry} />
                      ) : noServices ? (
                        <p className="text-sm text-muted-foreground">
                          <Link href="/services/create" className="text-primary underline">Create a service</Link> before adding items.
                        </p>
                      ) : unavailable && !services.loading && (
                        <p className="text-sm text-destructive">Choose an available service.</p>
                      )}
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item name <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} required maxLength={255} placeholder="Kitchen layout" className="h-11 rounded-lg shadow-none" />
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
                          placeholder="Describe what this item includes"
                          className="min-h-[152px] resize-y rounded-lg py-3 shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <RecordPanel title="Item image" icon={ImageIcon}>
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
                <ImagePreview url={form.watch("image_url")} />
              </RecordPanel>
            </div>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={submitting} onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" className="h-11 flex-1 rounded-lg has-[>svg]:px-5 @min-[30rem]/main:flex-none" disabled={blocked}>
                {editing ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
                {editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create item")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
