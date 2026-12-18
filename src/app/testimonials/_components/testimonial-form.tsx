"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, CircleAlert, Eye, MessageSquareQuote, Plus, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { type Testimonial, testimonialError } from "./testimonial";
import { ratings, TestimonialCard } from "./testimonial-display";

const schema = z.object({
  name: z.string().trim().min(1, "Enter the client’s name.").max(255),
  message: z.string().trim().min(1, "Enter the client’s message.").refine(
    (value) => new TextEncoder().encode(value).length <= 65535, "Message is too long.",
  ),
  rating: z.number().int().min(1).max(5).nullable(),
  is_featured: z.union([z.boolean(), z.literal(0), z.literal(1)]),
});

type Values = z.infer<typeof schema>;

export function TestimonialForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<Testimonial, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", message: "", rating: null, is_featured: false },
    refineCoreProps: {
      resource: "testimonials",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Testimonial updated" : "Testimonial created" },
      errorNotification: false,
      onMutationError: (error) => {
        form.setError("root.server", { type: "server", message: testimonialError(error) });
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
    await onFinish({ ...values, is_featured: Number(values.is_featured) === 1 }).catch(() => {
      // onMutationError displays feedback without clearing the user's input.
    });
  }

  return (
    <RecordLayout resource="testimonials" label="testimonial" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={testimonialError(query.error)} retry={query.refetch} />
      ) : editing && !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading testimonial…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid min-w-0 items-start gap-[18px] @min-[46rem]/main:grid-cols-[1.1fr_0.9fr]">
              <RecordPanel title="Client feedback" icon={MessageSquareQuote}>
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client name <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} required value={field.value ?? ""} maxLength={255} placeholder="Full name" className="h-11 rounded-lg shadow-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          required
                          value={field.value ?? ""}
                          placeholder="Enter the client’s feedback"
                          className="min-h-[136px] resize-y rounded-lg py-3 shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <fieldset>
                        <legend className="text-sm font-medium">Rating</legend>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3">
                          <div className="-ml-2 flex">
                            {ratings.map((value) => (
                              <label key={value} className="relative grid size-11 cursor-pointer place-items-center">
                                <input
                                  ref={value === 1 ? field.ref : undefined}
                                  type="radio"
                                  name={field.name}
                                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                                  className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                                  value={value}
                                  checked={field.value === value}
                                  onChange={() => field.onChange(value)}
                                  onBlur={field.onBlur}
                                />
                                <Star
                                  aria-hidden="true"
                                  className={cn(
                                    "pointer-events-none size-6 rounded-sm text-muted-foreground peer-hover:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                                    value <= (field.value ?? 0) && "fill-current text-primary",
                                  )}
                                />
                              </label>
                            ))}
                          </div>
                          {field.value != null && (
                            <Button type="button" variant="ghost" size="sm" className="text-primary" onClick={() => field.onChange(null)}>
                              Clear rating
                            </Button>
                          )}
                        </div>
                      </fieldset>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_featured"
                  render={({ field }) => (
                    <FormItem className="grid-cols-[1fr_auto] items-center border-t pt-4">
                      <FormLabel className="cursor-pointer py-2">Featured testimonial</FormLabel>
                      <FormControl>
                        <Switch ref={field.ref} name={field.name} checked={Number(field.value) === 1} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                      </FormControl>
                      <FormMessage className="col-span-2" />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <RecordPanel title="Live preview" icon={Eye}>
                <TestimonialCard {...form.watch()} preview />
              </RecordPanel>
            </div>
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
                {editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create testimonial")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
