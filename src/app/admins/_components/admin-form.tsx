"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useDataProvider, useInvalidate, useLogout, useNotification, useOne, useResourceParams, type HttpError,
} from "@refinedev/core";
import { Check, CircleAlert, Eye, EyeOff, KeyRound, ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { redirect, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, type Control } from "react-hook-form";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { type Administrator, type AdminProfile, adminError, useCurrentAdmin } from "./admin-data";
import { RoleBadge } from "./admin-display";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(255),
  role: z.enum(["editor", "super_admin"]),
  changePassword: z.boolean(),
  password: z.string(),
  confirm: z.string(),
}).superRefine((values, ctx) => {
  if (!values.changePassword) return;
  if (values.password.length < 8) {
    ctx.addIssue({ code: "custom", path: ["password"], message: "Use at least 8 characters." });
  } else if (new TextEncoder().encode(values.password).length > 72) {
    ctx.addIssue({ code: "custom", path: ["password"], message: "Use a password of 72 bytes or fewer." });
  }
  if (values.password !== values.confirm) {
    ctx.addIssue({ code: "custom", path: ["confirm"], message: "The passwords do not match." });
  }
});

type Values = z.infer<typeof schema>;

function PasswordField({ control, name, label }: {
  control: Control<Values>;
  name: "password" | "confirm";
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel>{label} <span className="text-destructive">*</span></FormLabel>
        <div className="relative">
          <FormControl>
            <Input {...field} required type={visible ? "text" : "password"} autoComplete="new-password"
              className="h-11 rounded-lg pr-12 shadow-none" />
          </FormControl>
          <Button type="button" size="icon" variant="ghost" className="absolute top-0 right-0 size-11"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} onClick={() => setVisible(!visible)}>
            <Icon aria-hidden="true" />
          </Button>
        </div>
        <FormMessage />
      </FormItem>
    )} />
  );
}

function AccountForm({ record, viewer }: { record?: Administrator; viewer: AdminProfile }) {
  const router = useRouter();
  const provider = useDataProvider();
  const invalidate = useInvalidate();
  const { open } = useNotification();
  const { mutate: logout } = useLogout();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: record?.email ?? "",
      role: record?.role ?? "editor",
      changePassword: !record,
      password: "",
      confirm: "",
    },
  });
  const { isSubmitting, errors } = form.formState;
  const role = form.watch("role");
  const changePassword = form.watch("changePassword");

  async function submit(values: Values) {
    const email = values.email.toLowerCase();
    const fields = {
      ...(!record || email !== record.email ? { email } : {}),
      ...(!record || values.role !== record.role ? { role: values.role } : {}),
      ...(values.changePassword ? { password: values.password } : {}),
    };
    if (!Object.keys(fields).length) return;
    let delivery: string | undefined;
    try {
      // Keep credentials out of the query and mutation caches.
      const response = record
        ? await provider().update({ resource: "admins", id: record.id, variables: fields })
        : await provider().create({ resource: "admins", variables: fields });
      delivery = response.data?.delivery;
    } catch (failure) {
      const error = failure as HttpError;
      const status = error.response?.status ?? error.statusCode;
      if (status === 401) {
        logout();
        return;
      }
      if (status === 409) {
        form.setError("email", { message: adminError(error) }, { shouldFocus: true });
        return;
      }
      if (status === 403) void invalidate({ resource: "auth", invalidates: ["detail"], id: "me" });
      form.setError("root.server", { message: adminError(error) });
      return;
    }
    open?.({
      type: "success",
      message: record ? "Administrator updated" : "Administrator created",
      description: delivery === "sent" ? "A verification code was sent to the administrator."
        : delivery === "unavailable" ? "Email delivery failed. The administrator can request a new code after signing in."
        : undefined,
    });
    void invalidate({ resource: "admins", invalidates: ["all"] });
    router.replace("/admins");
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="grid min-w-0 gap-5">
        <fieldset disabled={isSubmitting} className="grid min-w-0 items-start gap-[18px] @min-[46rem]/main:grid-cols-2">
          <RecordPanel title="Account" icon={UserRound}>
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel>Email <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input {...field} required type="email" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={255}
                    placeholder="name@example.com" className="h-11 rounded-lg shadow-none" />
                </FormControl>
                <p className="text-xs leading-5 text-muted-foreground">
                  New and changed addresses require email verification before workspace access.
                </p>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="role" render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                {viewer.role !== "super_admin" ? (
                  <div className="grid gap-2">
                    <RoleBadge role={field.value} />
                    <p className="text-[13px] text-muted-foreground">
                      You can create editor accounts only.
                    </p>
                  </div>
                ) : (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger ref={field.ref} onBlur={field.onBlur} className="w-full rounded-lg shadow-none data-[size=default]:h-11">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="super_admin">Super admin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex items-start gap-3 rounded-lg bg-muted/60 p-4 text-[13px] leading-5 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden="true" />
              <p>{role === "super_admin"
                ? "Super admins can manage website content and create, edit or delete administrator accounts."
                : "Editors can manage website content and create other editor accounts."}</p>
            </div>
          </RecordPanel>
          <RecordPanel title="Password" icon={KeyRound}>
            {record && (
              <FormField control={form.control} name="changePassword" render={({ field }) => (
                <FormItem className="grid-cols-[1fr_auto] items-center">
                  <FormLabel className="cursor-pointer py-1">Change password</FormLabel>
                  <FormControl>
                    <Switch ref={field.ref} checked={field.value} onCheckedChange={(enabled) => {
                      field.onChange(enabled);
                      if (!enabled) {
                        form.resetField("password");
                        form.resetField("confirm");
                      }
                    }} />
                  </FormControl>
                </FormItem>
              )} />
            )}
            {changePassword ? (
              <>
                <PasswordField control={form.control} name="password" label={record ? "New password" : "Password"} />
                <PasswordField control={form.control} name="confirm" label="Confirm password" />
                <p className="text-[13px] leading-5 text-muted-foreground">
                  Use at least 8 characters.
                  {record && " Saving this password signs this administrator out on all devices."}
                </p>
              </>
            ) : (
              <p className="text-[13px] leading-5 text-muted-foreground">The current password will stay the same.</p>
            )}
          </RecordPanel>
        </fieldset>
        {errors.root?.server && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertDescription>{errors.root.server.message}</AlertDescription>
          </Alert>
        )}
        <div className="flex justify-end gap-2.5">
          <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={isSubmitting} onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" className="h-11 flex-1 rounded-lg @min-[30rem]/main:flex-none"
            disabled={isSubmitting || (!!record && !changePassword && role === record.role && form.watch("email").trim().toLowerCase() === record.email)}>
            {record ? <Check aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
            {isSubmitting ? "Saving…" : record ? "Save changes" : "Create admin"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export function AdminForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const { id } = useResourceParams();
  const viewer = useCurrentAdmin();
  const allowed = viewer.result?.role === "super_admin";
  const { result, query } = useOne<Administrator>({
    resource: "admins",
    id,
    queryOptions: { enabled: editing && allowed, retry: false, refetchOnWindowFocus: false },
    errorNotification: false,
  });

  if (editing && viewer.result && viewer.result.id === result?.id) redirect("/profile");

  return (
    <RecordLayout resource="admins" label="admin" action={action} title={editing ? "Edit administrator" : "New administrator"}>
      {viewer.query.isError ? (
        <RecordLoadError message={adminError(viewer.query.error)} retry={viewer.query.refetch} />
      ) : editing && viewer.result && !allowed ? (
        <p role="alert" className="rounded-xl border bg-card p-5 text-sm">Only super admins can edit administrator accounts.</p>
      ) : editing && query.isError ? (
        <RecordLoadError message={adminError(query.error)} retry={query.refetch} />
      ) : !viewer.result || (editing && !result) ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading account…</p>
      ) : (
        <AccountForm key={JSON.stringify([result?.id, result?.email, result?.role])} record={editing ? result : undefined} viewer={viewer.result} />
      )}
    </RecordLayout>
  );
}
