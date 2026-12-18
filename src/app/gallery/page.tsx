"use client";

import { useList, type CrudFilter } from "@refinedev/core";
import { ArrowUpDown, Images, LoaderCircle, Plus, Search, X } from "lucide-react";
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
import { type GalleryItem, galleryError } from "./_components/gallery";
import { GalleryGrid, galleryColumns } from "./_components/gallery-grid";

const sorts = [
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "category", order: "asc", label: "Category A–Z" },
  { field: "category", order: "desc", label: "Category Z–A" },
  { field: "title", order: "asc", label: "Title A–Z" },
  { field: "title", order: "desc", label: "Title Z–A" },
  { field: "image_url", order: "asc", label: "Image URL A–Z" },
  { field: "image_url", order: "desc", label: "Image URL Z–A" },
] as const;

type Filters = { search: string; category: string };
type Changes = Partial<Filters & { sort: string; pageSize: string }>;

function updateList(currentPage: number, changes: Changes = {}) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/gallery") return;
  url.searchParams.set("currentPage", String(currentPage));
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url.href);
}

function clearFilters() {
  updateList(1, { search: "", category: "" });
}

const selectClass = "min-w-0 w-full rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[40rem]/main:data-[size=default]:h-10 [&>span]:truncate";

function GalleryFilters({ search, category, categories, sort }: Filters & {
  sort: string;
  categories: string[];
}) {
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
      <div role="search" className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5 @min-[40rem]/main:grid-cols-[minmax(0,1fr)_11rem_auto] @min-[54rem]/main:flex-1">
        <div className="relative col-span-2 min-w-0 @min-[40rem]/main:col-span-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by title or category"
            placeholder="Search images..."
            maxLength={255}
            className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) apply({});
            }}
          />
        </div>
        <Select value={category ? `category:${category}` : "all"} onValueChange={(value) => apply({ category: value === "all" ? "" : value.slice("category:".length) })}>
          <SelectTrigger aria-label="Filter by category" className={`${selectClass} ${!draft && !search && !category ? "col-span-2 @min-[40rem]/main:col-span-1" : ""}`}><SelectValue /></SelectTrigger>
          <SelectContent className="max-w-[min(20rem,90vw)]">
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item} value={`category:${item}`} className="wrap-anywhere">{item}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          className="h-11 text-primary disabled:hidden @min-[40rem]/main:h-10 @min-[40rem]/main:disabled:inline-flex"
          disabled={!draft && !search && !category}
          onClick={() => { setDraft(""); clearFilters(); }}
        >
          <X aria-hidden="true" /> Clear
        </Button>
      </div>
      <Select value={sort} onValueChange={(value) => apply({ sort: value })}>
        <SelectTrigger aria-label="Sort images" className="border-0 bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent">
          <ArrowUpDown aria-hidden="true" /><SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map(({ field, order, label }) => <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </>
  );
}

export default function GalleryList() {
  const params = useSearchParams();
  const search = params.get("search")?.trim() ?? "";
  const category = params.get("category")?.trim() ?? "";
  const { field, order } = sorts.find((s) => `${s.field}:${s.order}` === params.get("sort")) ?? sorts[0];
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 12;
  const filters: CrudFilter[] = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (category) filters.push({ field: "category", operator: "eq", value: category });

  const { result, query } = useList<GalleryItem>({
    resource: "gallery",
    meta: { includeCategories: true },
    pagination: { currentPage, pageSize, mode: "server" },
    filters,
    sorters: [{ field, order }],
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const options: string[] = query.data?.categories ?? [];
  const categories = category && !options.includes(category) ? [category, ...options] : options;
  const pageCount = Math.max(1, Math.ceil((result.total ?? 0) / pageSize));

  useEffect(() => {
    if (query.isSuccess && !query.isFetching && currentPage > pageCount) updateList(pageCount);
  }, [currentPage, pageCount, query.isFetching, query.isSuccess]);

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Gallery" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/gallery/create"><Plus aria-hidden="true" /> Add image</Link>
        </Button>
      </WorkspaceBanner>
      <section className="grid min-w-0 grid-cols-1 gap-[18px]" aria-label="Gallery">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] rounded-xl border bg-card text-card-foreground items-center gap-x-4 gap-y-2 px-4 pt-4 pb-3 @min-[40rem]/main:px-5 @min-[54rem]/main:flex @min-[54rem]/main:p-5">
          <GalleryFilters search={search} category={category} categories={categories} sort={`${field}:${order}`} />
          <span role="status" className="row-start-2 flex items-center gap-2 text-[13px] text-muted-foreground">
            {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {query.isSuccess && <>{result.total} image{result.total !== 1 && "s"}</>}
          </span>
        </div>
        {query.isError ? (
          <div className="min-w-0"><RecordLoadError message={galleryError(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className={galleryColumns}>
            <span className="sr-only">Loading gallery images</span>
            {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-16 text-center">
            <Images aria-hidden="true" className="size-6 text-primary" />
            <h2 className="font-semibold">{filters.length ? "No matching images" : "No images yet"}</h2>
            {!!filters.length && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <GalleryGrid records={result.data} />
            <div className="overflow-hidden rounded-xl border border-t-0 bg-card">
              <WorkspacePagination
                label="Gallery pagination"
                currentPage={currentPage}
                pageCount={pageCount}
                pageSize={pageSize}
                setCurrentPage={(page) => updateList(page)}
                setPageSize={(size) => updateList(1, { pageSize: String(size) })}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
