"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, Mail, MessageSquareText, Phone, Plus, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { type Lead, leadErrorMessage, leadErrorNotification, serviceId, statuses } from "./lead";
import { LeadLoadError } from "./lead-display";
import { LeadPanel, recordGrid } from "./lead-record-layout";
import { useLeadServices } from "./use-lead-services";

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name."),
  phone: z.string().trim().min(7, "Enter a phone number with at least 7 characters."),
  email: z.string().trim().refine(
    (value) => !value || z.string().email().safeParse(value).success,
    "Enter a valid email address.",
  ).nullish(),
  message: z.string().nullish(),
  service_id: z.coerce.number().int().positive().nullish(),
  status: z.enum(statuses).optional(),
});

type Values = z.infer<typeof schema>;

const contactFields = [
  { name: "name", label: "Name", type: "text", icon: UserRound, placeholder: "Full name" },
  { name: "phone", label: "Phone", type: "tel", icon: Phone, placeholder: "Phone number" },
  { name: "email", label: "Email", type: "email", icon: Mail, placeholder: "Email address" },
] as const;

const selectClass = "w-full min-w-0 rounded-lg shadow-none data-[size=default]:h-11 [&>span]:truncate";

export function LeadForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const services = useLeadServices();
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<Lead, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", email: "", message: "", service_id: null },
    refineCoreProps: {
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Lead updated" : "Lead created" },
      errorNotification: leadErrorNotification,
      onMutationError: (error) => {
        const details = error.response?.data?.error;
        if (error.response?.status !== 422 || typeof details !== "string") return;
        // The API joins validation issues as "body.field message, body.field message".
        for (const issue of details.split(/, (?=body\.)/)) {
          const match = /^body\.(\w+) (.+)$/.exec(issue);
          if (match && Object.hasOwn(schema.shape, match[1])) {
            form.setError(match[1] as keyof Values, { type: "server", message: match[2] });
          }
        }
      },
    },
  });

  const lead = query?.data?.data;
  const savedService = serviceId(lead);
  const selectedId = String(form.watch("service_id") ?? savedService);
  const serviceMissing = !!selectedId && !services.names.has(selectedId);
  const submitting = form.formState.isSubmitting;

  async function onSubmit(values: Values) {
    if (formLoading || serviceMissing || (editing && !lead)) return;
    if (lead?.email && !values.email) {
      form.setError("email", { message: "Enter a replacement email or keep the existing one." });
      return;
    }

    // Omit empty optional fields. The API assigns the initial status on creation.
    const payload: Values = { name: values.name, phone: values.phone };
    if (values.email) payload.email = values.email;
    if (values.message || lead?.message) payload.message = values.message ?? "";
    if (selectedId) payload.service_id = values.service_id ?? Number(savedService);
    if (editing) payload.status = values.status;

    await onFinish(payload).catch(() => {
      // Refine handles the API notification and field errors above.
    });
  }

  if (editing && query?.isError) {
    return <LeadLoadError message={leadErrorMessage(query.error)} retry={query.refetch} />;
  }
  if (editing && !lead) return <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground" role="status">Loading lead…</p>;

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className={recordGrid}>
          <LeadPanel title="Contact details" icon={UserRound}>
            {contactFields.map(({ name, label, type, icon: Icon, placeholder }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {label}
                      {name !== "email" && <span aria-hidden="true" className="text-destructive">*</span>}
                    </FormLabel>
                    <div className="relative">
                      <Icon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <FormControl>
                        <Input
                          {...field}
                          className="h-11 rounded-lg pl-10 shadow-none"
                          type={type}
                          autoComplete={name === "phone" ? "tel" : name}
                          required={name !== "email"}
                          value={field.value ?? ""}
                          placeholder={placeholder}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </LeadPanel>

          <LeadPanel title="Enquiry details" icon={MessageSquareText}>
            <div className={editing ? "grid min-w-0 gap-5 @min-[56rem]/main:grid-cols-[minmax(0,1fr)_9rem]" : "min-w-0"}>
              <FormField
                control={form.control}
                name="service_id"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Service</FormLabel>
                    <Select
                      disabled={services.loading}
                      value={serviceMissing ? "" : selectedId}
                      onValueChange={(value) => {
                        // Radix can emit an empty value as asynchronous options mount.
                        if (value) field.onChange(value === "none" ? null : Number(value));
                      }}
                    >
                      <FormControl>
                        <SelectTrigger ref={field.ref} onBlur={field.onBlur} className={selectClass}>
                          <SelectValue placeholder={services.loading ? "Loading services..." : "Select a service"}>
                            {services.names.get(selectedId)}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {!savedService && <SelectItem value="none">No service</SelectItem>}
                        {Array.from(services.names, ([id, name]) => (
                          <SelectItem key={id} value={id}>{name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage>
                      {serviceMissing && !services.loading && !services.failed &&
                        "The saved service is unavailable. Select another service."}
                    </FormMessage>
                  </FormItem>
                )}
              />
              {editing && (
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel>Status</FormLabel>
                      <Select
                        value={field.value ?? lead?.status}
                        onValueChange={(value) => { if (value) field.onChange(value); }}
                      >
                        <FormControl>
                          <SelectTrigger ref={field.ref} onBlur={field.onBlur} className={selectClass}>
                            <SelectValue placeholder="Select a status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {statuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status[0].toUpperCase() + status.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            {services.failed && (
              <LeadLoadError message="Could not load all services." retry={services.retry} />
            )}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value ?? ""}
                      placeholder="Enter the client’s message"
                      className="min-h-[130px] resize-y rounded-lg py-3 shadow-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </LeadPanel>
        </div>
        <div className="flex justify-end gap-2.5">
          <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={submitting} onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" className="h-11 flex-1 rounded-lg has-[>svg]:px-5 @min-[30rem]/main:flex-none" disabled={submitting || formLoading || serviceMissing}>
            {editing ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create lead")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
