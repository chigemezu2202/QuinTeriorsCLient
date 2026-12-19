"use client";

import { useUpdate, type HttpError } from "@refinedev/core";
import { ArrowLeft, Check, CircleAlert, Clock3, Globe2, Link2, MapPin, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useFormContext } from "react-hook-form";

import { WorkspaceBanner } from "@/components/refine-ui/layout/workspace-banner";
import { RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  fields, settingsError, validateField, type FieldName, type Settings, type SettingsValues,
} from "./settings-data";

const fieldNames = Object.keys(fields) as FieldName[];

function readValues(settings: Settings): SettingsValues {
  return Object.fromEntries(fieldNames.map((key) => [key, settings[key] ?? ""])) as SettingsValues;
}

function changedFields(values: SettingsValues, initial: SettingsValues) {
  const changes: Partial<SettingsValues> = {};
  for (const key of fieldNames) {
    const value = values[key].trim();
    if (value !== initial[key].trim()) changes[key] = value;
  }
  return changes;
}

function SettingField({ name, type = "text", placeholder }: {
  name: FieldName;
  type?: "text" | "email" | "tel" | "url" | "textarea";
  placeholder?: string;
}) {
  const { control, formState } = useFormContext<SettingsValues>();
  const { label, max } = fields[name];
  const required = name === "site_name";

  return (
    <FormField
      name={name}
      control={control}
      rules={{
        validate: (raw) => {
          const value = raw.trim();
          if (!required && value === formState.defaultValues?.[name]?.trim()) return true;
          return validateField(name, value);
        },
      }}
      render={({ field }) => (
        <FormItem className="min-w-0">
          <FormLabel>{label}{required && <span className="text-destructive">*</span>}</FormLabel>
          <FormControl>
            {type === "textarea" ? (
              <Textarea {...field} maxLength={max ?? undefined} placeholder={placeholder}
                rows={1} className={`resize-y rounded-lg py-2.5 shadow-none ${name === "headline" || name === "tagline" ? "min-h-11" : "min-h-20"}`} />
            ) : (
              <Input {...field} type={type} maxLength={max ?? undefined} required={required} placeholder={placeholder}
                className="h-11 min-w-0 rounded-lg shadow-none" />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [initial] = useState(() => readValues(settings));
  const [discard, setDiscard] = useState(false);
  const form = useForm<SettingsValues>({ defaultValues: initial });
  const { mutate, mutation } = useUpdate<{ id: number }, HttpError, Partial<SettingsValues>>({
    mutationOptions: { retry: false, networkMode: "always" },
  });
  const saving = mutation.isPending;
  const dirty = !mutation.isSuccess && Object.keys(changedFields(form.watch(), initial)).length > 0;

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function cancel() {
    if (dirty) setDiscard(true);
    else router.replace("/settings");
  }

  function submit(values: SettingsValues) {
    const changes = changedFields(values, initial);
    if (saving || !Object.keys(changes).length) return;
    if (new TextEncoder().encode(JSON.stringify(changes)).length > 100 * 1024) {
      form.setError("root.server", { message: "These changes exceed 100 KB. Shorten the address or social links." });
      return;
    }
    mutate({
      resource: "settings",
      id: settings.id,
      values: changes,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Settings updated" },
      errorNotification: false,
    }, {
      onSuccess: () => router.replace("/settings"),
      onError: (error) => {
        form.setError("root.server", { message: settingsError(error) });
      },
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <WorkspaceBanner title="Edit settings" eyebrow={
        <button type="button" disabled={saving} onClick={cancel}
          className="-my-2 flex items-center gap-2 py-2 tracking-[0.16em] uppercase hover:underline">
          <ArrowLeft aria-hidden="true" className="size-3.5" /> Settings
        </button>
      } />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid min-w-0 gap-5">
          <fieldset disabled={saving} className="grid min-w-0 items-start gap-[18px] @min-[40rem]/main:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="grid min-w-0 gap-[18px]">
              <RecordPanel title="Website identity" icon={Globe2}>
                <SettingField name="site_name" />
                <SettingField name="tagline" type="textarea" />
                <SettingField name="headline" type="textarea" />
                <SettingField name="sub_headline" type="textarea" />
              </RecordPanel>
              <RecordPanel title="Contact details" icon={UserRound}>
                <SettingField name="email" type="email" placeholder="hello@example.com" />
                <div className="grid min-w-0 items-start gap-5 @min-[32rem]/main:grid-cols-2 @min-[40rem]/main:grid-cols-1 @min-[54rem]/main:grid-cols-2">
                  <SettingField name="phone" type="tel" />
                  <SettingField name="whatsapp" type="tel" />
                </div>
              </RecordPanel>
            </div>
            <div className="grid min-w-0 gap-[18px]">
              <RecordPanel title="Location" icon={MapPin}>
                <SettingField name="address" type="textarea" />
                <div className="grid min-w-0 grid-cols-2 items-start gap-3">
                  <SettingField name="city" />
                  <SettingField name="state" />
                </div>
                <SettingField name="country" />
              </RecordPanel>
              <RecordPanel title="Business hours" icon={Clock3}>
                <SettingField name="business_hours_weekdays" placeholder="8:30 AM – 5:30 PM" />
                <SettingField name="business_hours_saturday" placeholder="10:00 AM – 4:00 PM" />
              </RecordPanel>
              <RecordPanel title="Social links" icon={Link2}>
                <SettingField name="facebook_url" type="url" placeholder="https://facebook.com/…" />
                <SettingField name="tiktok_url" type="url" placeholder="https://tiktok.com/@…" />
              </RecordPanel>
            </div>
          </fieldset>
          <div className="grid min-w-0 gap-3 rounded-xl border bg-card p-3 shadow-sm @min-[40rem]/main:p-4">
            {form.formState.errors.root?.server && (
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertDescription>{form.formState.errors.root.server.message}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {dirty && <span role="status" className="mr-auto hidden text-[13px] text-muted-foreground @min-[30rem]/main:block">Unsaved changes</span>}
              <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={saving} onClick={cancel}>Cancel</Button>
              <Button type="submit" disabled={saving || !dirty} className="h-11 flex-1 rounded-lg @min-[30rem]/main:flex-none">
                <Check aria-hidden="true" /> {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        </form>
      </Form>
      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>Your unsaved settings will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.replace("/settings")}>Discard changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
