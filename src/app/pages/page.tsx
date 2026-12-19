"use client";

import { useList, type CrudFilter } from "@refinedev/core";
import { ArrowUpDown, FileText, LoaderCircle, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { WorkspaceBanner, bannerAction } from "@/components/refine-ui/layout/workspace-banner";
import { WorkspacePagination } from "@/components/refine-ui/layout/workspace-pagination";
import { RecordLoadError } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { type PageSummary, pageError } from "./_components/page-data";
import { PageRows } from "./_components/page-rows";

const sorts = [
  { field: "updated_at", order: "desc", label: "Recently updated" },
  { field: "updated_at", order: "asc", label: "Oldest update" },
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "title", order: "asc", label: "Title A–Z" },
  { field: "title", order: "desc", label: "Title Z–A" },
  { field: "slug", order: "asc", label: "Slug A–Z" },
  { field: "slug", order: "desc", label: "Slug Z–A" },
  { field: "is_published", order: "desc", label: "Published first" },
  { field: "is_published", order: "asc", label: "Drafts first" },
] as const;

type Filters = { search: string; is_published: string };
type Changes = Partial<Filters & { sort: string; pageSize: string }>;

function updateList(currentPage: number, changes: Changes = {}) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/pages") return;
  url.searchParams.set("currentPage", String(currentPage));
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url.href);
}

function clearFilters() {
  updateList(1, { search: "", is_published: "" });
}

const selectClass = "min-w-0 w-full rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[40rem]/main:data-[size=default]:h-10 [&>span]:truncate";

function PageFilters({ search, is_published, sort }: Filters & { sort: string }) {
  const [draft, setDraft] = useState(search);
  useEffect(() => { setDraft(search); }, [search]);

  useEffect(() => {
    if (draft.trim() === search) return;
    const timer = setTimeout(() => updateList(1, { search: draft.trim() }), 350);
    return () => clearTimeout(timer);
  }, [draft, search]);

  function apply(changes: Changes) {
    updateList(1, { search: draft.trim(), ...changes });
  }

  return (
    <>
      <div role="search" className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5 @min-[40rem]/main:grid-cols-[minmax(0,1fr)_10rem_auto] @min-[55rem]/main:flex-1">
        <div className="relative col-span-2 min-w-0 @min-[40rem]/main:col-span-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by title or slug"
            placeholder="Search title or slug..."
            maxLength={255}
            className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) apply({});
            }}
          />
        </div>
        <Select value={is_published || "all"} onValueChange={(value) => apply({ is_published: value === "all" ? "" : value })}>
          <SelectTrigger aria-label="Filter by status" className={`${selectClass} ${!draft && !search && !is_published ? "col-span-2 @min-[40rem]/main:col-span-1" : ""}`}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="1">Published</SelectItem>
            <SelectItem value="0">Draft</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          className="h-11 text-primary disabled:hidden @min-[40rem]/main:h-10 @min-[40rem]/main:disabled:inline-flex"
          disabled={!draft && !search && !is_published}
          onClick={() => { setDraft(""); clearFilters(); }}
        >
          <X aria-hidden="true" /> Clear
        </Button>
      </div>
      <Select value={sort} onValueChange={(value) => apply({ sort: value })}>
        <SelectTrigger aria-label="Sort pages" className="border-0 bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent">
          <ArrowUpDown aria-hidden="true" /><SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map(({ field, order, label }) => <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </>
  );
}

export default function PagesList() {
  const params = useSearchParams();
  const search = params.get("search")?.trim() ?? "";
  const status = params.get("is_published") ?? "";
  const published = /^[01]$/.test(status) ? status : "";
  const { field, order } = sorts.find((s) => `${s.field}:${s.order}` === params.get("sort")) ?? sorts[0];
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 10;
  const filters: CrudFilter[] = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (published) filters.push({ field: "is_published", operator: "eq", value: published });

  const { result, query } = useList<PageSummary>({
    resource: "pages",
    pagination: { currentPage, pageSize, mode: "server" },
    filters,
    sorters: [{ field, order }],
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const pageCount = Math.max(1, Math.ceil((result.total ?? 0) / pageSize));

  useEffect(() => {
    if (query.isSuccess && !query.isFetching && currentPage > pageCount) updateList(pageCount);
  }, [currentPage, pageCount, query.isFetching, query.isSuccess]);

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Pages" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/pages/create"><Plus aria-hidden="true" /> New page</Link>
        </Button>
      </WorkspaceBanner>
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground" aria-label="Pages">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 @min-[40rem]/main:gap-x-4 gap-y-2 px-4 pt-4 pb-2 @min-[40rem]/main:px-5 @min-[55rem]/main:flex @min-[55rem]/main:p-5">
          <PageFilters search={search} is_published={published} sort={`${field}:${order}`} />
          <span role="status" className="row-start-2 flex items-center gap-1.5 text-[13px] text-muted-foreground">
            {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {query.isSuccess && <>{result.total} page{result.total !== 1 && "s"}</>}
          </span>
        </div>
        {query.isError ? (
          <div className="px-4 pb-4"><RecordLoadError message={pageError(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className="space-y-5 border-t p-5">
            <span className="sr-only">Loading pages</span>
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 border-t px-4 py-16 text-center">
            <FileText aria-hidden="true" className="size-6 text-primary" />
            <h2 className="font-semibold">{filters.length ? "No matching pages" : "No pages yet"}</h2>
            {!!filters.length && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <PageRows records={result.data} />
            <WorkspacePagination
              label="Pages pagination"
              currentPage={currentPage}
              pageCount={pageCount}
              pageSize={pageSize}
              setCurrentPage={(page) => updateList(page)}
              setPageSize={(size) => updateList(1, { pageSize: String(size) })}
            />
          </>
        )}
      </section>
    </div>
  );
}
