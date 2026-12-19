"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { Check, CircleAlert, FileText, Globe, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useWatch, type Control } from "react-hook-form";
import { z } from "zod";

import { RecordLayout, RecordLoadError, RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { type SitePage, pageError } from "./page-data";

const schema = z.object({
  title: z.string().trim().min(1, "Enter a page title.").max(255),
  slug: z.string().trim().max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens."),
  content: z.string().nullable(),
  meta_title: z.string().trim().max(255).nullable(),
  meta_description: z.string().trim().refine(
    (value) => new TextEncoder().encode(value).length <= 65535, "Meta description is too long.",
  ).nullable(),
  is_published: z.union([z.boolean(), z.literal(0), z.literal(1)]).nullable(),
});

type Values = z.infer<typeof schema>;

function suggestSlug(title: string) {
  return title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 255).replace(/^-|-$/g, "");
}

function SearchPreview({ control }: { control: Control<Values> }) {
  const [title, slug, content, metaTitle, description] = useWatch({
    control, name: ["title", "slug", "content", "meta_title", "meta_description"],
  });

  return (
    <div className="min-w-0 border-t pt-5">
      <h3 className="mb-3 text-xs font-medium text-muted-foreground">Search result preview</h3>
      <div className="grid min-w-0 gap-1.5 rounded-lg bg-muted/60 p-4">
        <span className="truncate text-xs text-muted-foreground">QuinTeriors / {slug || "page-slug"}</span>
        <p className="line-clamp-2 text-base leading-6 font-semibold wrap-anywhere text-primary">
          {metaTitle?.trim() || title?.trim() || "Page title"}
        </p>
        <p className="line-clamp-3 text-[13px] leading-5 wrap-anywhere text-muted-foreground">
          {description?.trim() || content?.trim().slice(0, 250) || "Add a meta description or page content to preview it here."}
        </p>
      </div>
    </div>
  );
}

export function PageForm({ action }: { action: "create" | "edit" }) {
  const editing = action === "edit";
  const router = useRouter();
  const customSlug = useRef(editing);
  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm<SitePage, HttpError, Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", slug: "", content: "", meta_title: "", meta_description: "", is_published: false },
    refineCoreProps: {
      resource: "pages",
      action,
      queryOptions: { retry: false, refetchOnWindowFocus: false },
      createMutationOptions: { networkMode: "always", retry: false },
      updateMutationOptions: { networkMode: "always", retry: false },
      successNotification: { type: "success", message: editing ? "Page updated" : "Page created" },
      errorNotification: false,
      onMutationError: (error) => {
        if (error.response?.status === 409) {
          form.setError("slug", { type: "server", message: pageError(error) }, { shouldFocus: true });
          return;
        }
        form.setError("root.server", { type: "server", message: pageError(error) });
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
    const payload = { ...values, is_published: Number(values.is_published) === 1 };
    if (new TextEncoder().encode(JSON.stringify(payload)).length > 100 * 1024) {
      form.setError("content", { message: "The page exceeds the 100 KB request limit. Shorten the content." }, { shouldFocus: true });
      return;
    }
    await onFinish(payload).catch(() => {
      // onMutationError displays feedback without clearing the user's input.
    });
  }

  return (
    <RecordLayout resource="pages" label="page" action={action}>
      {editing && query?.isError ? (
        <RecordLoadError message={pageError(query.error)} retry={query.refetch} />
      ) : editing && !record ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading page…</p>
      ) : (
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid min-w-0 items-start gap-[18px] @min-[48rem]/main:grid-cols-[minmax(0,1.35fr)_minmax(19rem,1fr)]">
              <RecordPanel title="Page content" icon={FileText}>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} required maxLength={255} placeholder="About us" className="h-11 rounded-lg shadow-none"
                          onChange={(event) => {
                            field.onChange(event);
                            if (!customSlug.current) {
                              form.setValue("slug", suggestSlug(event.target.value), { shouldValidate: form.formState.isSubmitted });
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug <span className="text-destructive">*</span></FormLabel>
                      <div className="relative min-w-0">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">/</span>
                        <FormControl>
                          <Input {...field} required maxLength={255} autoCapitalize="none" spellCheck={false}
                            placeholder="about-us" className="h-11 rounded-lg pl-6 shadow-none"
                            onChange={(event) => {
                              customSlug.current = true;
                              field.onChange(event);
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value ?? ""} placeholder="Write your page content…"
                          className="min-h-52 resize-y rounded-lg py-3 leading-6 shadow-none @min-[48rem]/main:min-h-72" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </RecordPanel>
              <div className="grid min-w-0 gap-[18px]">
                <RecordPanel title="Publication" icon={Globe}>
                  <FormField
                    control={form.control}
                    name="is_published"
                    render={({ field }) => (
                      <FormItem className="grid-cols-[1fr_auto] items-center">
                        <FormLabel className="cursor-pointer py-1">Published</FormLabel>
                        <FormControl>
                          <Switch ref={field.ref} name={field.name} checked={Number(field.value) === 1} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                        </FormControl>
                        <p className="col-span-2 text-[13px] text-muted-foreground">
                          {Number(field.value) === 1 ? "This page will be published when saved." : "This page will be saved as a draft."}
                        </p>
                        <FormMessage className="col-span-2" />
                      </FormItem>
                    )}
                  />
                </RecordPanel>
                <RecordPanel title="Search appearance" icon={Search}>
                  <FormField
                    control={form.control}
                    name="meta_title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meta title</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ""} maxLength={255} placeholder="Use the page title" className="h-11 rounded-lg shadow-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="meta_description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meta description</FormLabel>
                        <FormControl>
                          <Textarea {...field} value={field.value ?? ""} placeholder="Summarize this page for search results"
                            className="min-h-24 resize-y rounded-lg py-3 shadow-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <SearchPreview control={form.control} />
                </RecordPanel>
              </div>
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
                {editing ? (submitting ? "Saving…" : "Save changes") : (submitting ? "Creating…" : "Create page")}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </RecordLayout>
  );
}
