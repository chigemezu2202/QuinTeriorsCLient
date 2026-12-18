"use client";

import { useList, type CrudFilter } from "@refinedev/core";
import { ArrowUpDown, Images, LayoutGrid, List, LoaderCircle, Upload, Search, X } from "lucide-react";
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
import { type MediaFile, fileType, mediaError } from "./_components/media";
import { MediaFiles, mediaColumns } from "./_components/media-files";

const sorts = [
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "file_type", order: "asc", label: "Type A–Z" },
  { field: "file_type", order: "desc", label: "Type Z–A" },
  { field: "file_name", order: "asc", label: "Name A–Z" },
  { field: "file_name", order: "desc", label: "Name Z–A" },
  { field: "uploader_email", order: "asc", label: "Uploader A–Z" },
  { field: "uploader_email", order: "desc", label: "Uploader Z–A" },
] as const;

type Filters = { search: string; file_type: string };
type Changes = Partial<Filters & { sort: string; pageSize: string; view: string }>;

function updateList(currentPage: number, changes: Changes = {}) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/uploads") return;
  url.searchParams.set("currentPage", String(currentPage));
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url.href);
}

function clearFilters() {
  updateList(1, { search: "", file_type: "" });
}

const selectClass = "min-w-0 w-full rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[40rem]/main:data-[size=default]:h-10 [&>span]:truncate";

function MediaFilters({ search, file_type, types, sort }: Filters & {
  sort: string;
  types: string[];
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
      <div role="search" className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5 @min-[40rem]/main:grid-cols-[minmax(0,1fr)_9rem_auto] @min-[58rem]/main:flex-1">
        <div className="relative col-span-2 min-w-0 @min-[40rem]/main:col-span-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by file name or type"
            placeholder="Search files..."
            maxLength={255}
            className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) apply({});
            }}
          />
        </div>
        <Select value={file_type || "all"} onValueChange={(value) => apply({ file_type: value === "all" ? "" : value })}>
          <SelectTrigger aria-label="Filter by file type" className={`${selectClass} ${!draft && !search && !file_type ? "col-span-2 @min-[40rem]/main:col-span-1" : ""}`}><SelectValue /></SelectTrigger>
          <SelectContent className="max-w-[min(20rem,90vw)]">
            <SelectItem value="all">All types</SelectItem>
            {types.map((item) => (
              <SelectItem key={item} value={item} className="wrap-anywhere">{fileType(item)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          className="h-11 text-primary disabled:hidden @min-[40rem]/main:h-10 @min-[40rem]/main:disabled:inline-flex"
          disabled={!draft && !search && !file_type}
          onClick={() => { setDraft(""); clearFilters(); }}
        >
          <X aria-hidden="true" /> Clear
        </Button>
      </div>
      <Select value={sort} onValueChange={(value) => apply({ sort: value })}>
        <SelectTrigger aria-label="Sort files" className="border-0 bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent">
          <ArrowUpDown aria-hidden="true" /><SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map(({ field, order, label }) => <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </>
  );
}

export default function MediaLibrary() {
  const params = useSearchParams();
  const list = params.get("view") === "list";
  const search = params.get("search")?.trim() ?? "";
  const file_type = params.get("file_type")?.trim() ?? "";
  const { field, order } = sorts.find((s) => `${s.field}:${s.order}` === params.get("sort")) ?? sorts[0];
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 12;
  const filters: CrudFilter[] = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (file_type) filters.push({ field: "file_type", operator: "eq", value: file_type });

  const { result, query } = useList<MediaFile>({
    resource: "uploads",
    pagination: { currentPage, pageSize, mode: "server" },
    filters,
    sorters: [{ field, order }],
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const options: string[] = query.data?.types ?? [];
  const types = file_type && !options.includes(file_type) ? [file_type, ...options] : options;
  const pageCount = Math.max(1, Math.ceil((result.total ?? 0) / pageSize));

  useEffect(() => {
    if (query.isSuccess && !query.isFetching && currentPage > pageCount) updateList(pageCount);
  }, [currentPage, pageCount, query.isFetching, query.isSuccess]);

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Media library" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/uploads/create"><Upload aria-hidden="true" /> Upload image</Link>
        </Button>
      </WorkspaceBanner>
      <section className="grid min-w-0 grid-cols-1 gap-[18px]" aria-label="Media library">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] rounded-xl border bg-card text-card-foreground items-center gap-x-2 gap-y-2 @min-[40rem]/main:gap-x-4 px-4 pt-4 pb-3 @min-[40rem]/main:px-5 @min-[58rem]/main:flex @min-[58rem]/main:p-5">
          <MediaFilters search={search} file_type={file_type} types={types} sort={`${field}:${order}`} />
          <div className="row-start-2 flex items-center gap-3">
            <div role="group" aria-label="File layout" className="flex rounded-lg border bg-muted/50 p-0.5">
              {[{ label: "Grid", icon: LayoutGrid, value: "" }, { label: "List", icon: List, value: "list" }].map(({ label, icon: Icon, value }) => {
                const active = list === !!value;
                return (
                  <Button
                    key={label} variant="ghost" size="icon" aria-label={`${label} view`} aria-pressed={active}
                    className="size-9 rounded-md aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                    onClick={() => updateList(currentPage, { view: value })}
                  >
                    <Icon aria-hidden="true" />
                  </Button>
                );
              })}
            </div>
            <span role="status" className="flex items-center gap-1.5 text-[13px] whitespace-nowrap text-muted-foreground">
              {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {query.isSuccess && <span className="sr-only @min-[24rem]/main:not-sr-only">{result.total} file{result.total !== 1 && "s"}</span>}
            </span>
          </div>
        </div>
        {query.isError ? (
          <div className="min-w-0"><RecordLoadError message={mediaError(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className={mediaColumns}>
            <span className="sr-only">Loading media library</span>
            {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-16 text-center">
            <Images aria-hidden="true" className="size-6 text-primary" />
            <h2 className="font-semibold">{filters.length ? "No matching files" : "No files yet"}</h2>
            {!!filters.length && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <MediaFiles records={result.data} list={list} />
            <div className="overflow-hidden rounded-xl border border-t-0 bg-card">
              <WorkspacePagination
                label="Media library pagination"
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
