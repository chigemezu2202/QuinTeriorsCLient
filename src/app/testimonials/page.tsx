"use client";

import { useList, type CrudFilter } from "@refinedev/core";
import { ArrowUpDown, MessageSquareQuote, LoaderCircle, Plus, Search, X } from "lucide-react";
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
import { type Testimonial, testimonialError } from "./_components/testimonial";
import { ratings } from "./_components/testimonial-display";
import { TestimonialRows } from "./_components/testimonial-rows";

const sorts = [
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "rating", order: "desc", label: "Highest rated" },
  { field: "rating", order: "asc", label: "Lowest rated" },
  { field: "name", order: "asc", label: "Name A–Z" },
  { field: "name", order: "desc", label: "Name Z–A" },
  { field: "is_featured", order: "desc", label: "Featured first" },
  { field: "is_featured", order: "asc", label: "Standard first" },
  { field: "message", order: "asc", label: "Message A–Z" },
  { field: "message", order: "desc", label: "Message Z–A" },
] as const;

type Filters = { search: string; rating: string; is_featured: string };
type Changes = Partial<Filters & { sort: string; pageSize: string }>;

function updateList(currentPage: number, changes: Changes = {}) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/testimonials") return;
  url.searchParams.set("currentPage", String(currentPage));
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url.href);
}

function clearFilters() {
  updateList(1, { search: "", rating: "", is_featured: "" });
}

const selectClass = "min-w-0 w-full rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[40rem]/main:data-[size=default]:h-10 [&>span]:truncate";

function TestimonialFilters({ search, rating, is_featured, sort }: Filters & { sort: string }) {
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
      <div role="search" className="col-span-2 grid min-w-0 grid-cols-2 gap-2.5 @min-[40rem]/main:grid-cols-[minmax(0,1fr)_8.5rem_9rem_auto] @min-[62rem]/main:flex-1">
        <div className="relative col-span-2 min-w-0 @min-[40rem]/main:col-span-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by client name or message"
            placeholder="Search name or message..."
            maxLength={255}
            className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) apply({});
            }}
          />
        </div>
        <Select value={rating || "all"} onValueChange={(value) => apply({ rating: value === "all" ? "" : value })}>
          <SelectTrigger aria-label="Filter by rating" className={selectClass}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ratings</SelectItem>
            {ratings.map((n) => <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "star" : "stars"}</SelectItem>)}
            <SelectItem value="unrated">Not rated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={is_featured || "all"} onValueChange={(value) => apply({ is_featured: value === "all" ? "" : value })}>
          <SelectTrigger aria-label="Filter by placement" className={selectClass}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All placements</SelectItem>
            <SelectItem value="1">Featured</SelectItem>
            <SelectItem value="0">Standard</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          className="col-span-2 h-10 text-primary disabled:hidden @min-[40rem]/main:col-span-1 @min-[40rem]/main:disabled:inline-flex"
          disabled={!draft && !search && !rating && !is_featured}
          onClick={() => { setDraft(""); clearFilters(); }}
        >
          <X aria-hidden="true" /> Clear
        </Button>
      </div>
      <Select value={sort} onValueChange={(value) => apply({ sort: value })}>
        <SelectTrigger aria-label="Sort testimonials" className="border-0 bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent">
          <ArrowUpDown aria-hidden="true" /><SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map(({ field, order, label }) => <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </>
  );
}

export default function TestimonialsList() {
  const params = useSearchParams();
  const search = params.get("search")?.trim() ?? "";
  const stars = params.get("rating") ?? "";
  const placement = params.get("is_featured") ?? "";
  const rating = /^([1-5]|unrated)$/.test(stars) ? stars : "";
  const featured = /^[01]$/.test(placement) ? placement : "";
  const { field, order } = sorts.find((s) => `${s.field}:${s.order}` === params.get("sort")) ?? sorts[0];
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 10;
  const filters: CrudFilter[] = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (rating) filters.push({ field: "rating", operator: "eq", value: rating });
  if (featured) filters.push({ field: "is_featured", operator: "eq", value: featured });

  const { result, query } = useList<Testimonial>({
    resource: "testimonials",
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
      <WorkspaceBanner title="Testimonials" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/testimonials/create"><Plus aria-hidden="true" /> New testimonial</Link>
        </Button>
      </WorkspaceBanner>
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground" aria-label="Testimonials">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 pt-4 pb-2 @min-[40rem]/main:px-5 @min-[62rem]/main:flex @min-[62rem]/main:p-5">
          <TestimonialFilters search={search} rating={rating} is_featured={featured} sort={`${field}:${order}`} />
          <span role="status" className="row-start-2 flex items-center gap-2 text-[13px] text-muted-foreground">
            {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {query.isSuccess && <>{result.total} testimonial{result.total !== 1 && "s"}</>}
          </span>
        </div>
        {query.isError ? (
          <div className="px-4 pb-4"><RecordLoadError message={testimonialError(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className="space-y-5 border-t p-5">
            <span className="sr-only">Loading testimonials</span>
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 border-t px-4 py-16 text-center">
            <MessageSquareQuote aria-hidden="true" className="size-6 text-primary" />
            <h2 className="font-semibold">{filters.length ? "No matching testimonials" : "No testimonials yet"}</h2>
            {!!filters.length && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <TestimonialRows records={result.data} />
            <WorkspacePagination
              label="Testimonials pagination"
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
