"use client";

import { useList, type CrudFilter } from "@refinedev/core";
import { ArrowUpDown, ListTree, LoaderCircle, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { serviceErrorMessage } from "@/app/services/_components/service";
import { useServiceOptions } from "@/app/services/_components/use-service-options";
import { WorkspaceBanner, bannerAction } from "@/components/refine-ui/layout/workspace-banner";
import { WorkspacePagination } from "@/components/refine-ui/layout/workspace-pagination";
import { RecordLoadError } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ItemRows } from "./_components/item-rows";
import type { ServiceItem } from "./_components/service-item";

const sorts = [
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "name", order: "asc", label: "Name A–Z" },
  { field: "name", order: "desc", label: "Name Z–A" },
  { field: "service_name", order: "asc", label: "Service A–Z" },
  { field: "service_name", order: "desc", label: "Service Z–A" },
] as const;

type Changes = Partial<Record<"search" | "service_id" | "sort" | "pageSize", string>>;

function updateList(currentPage: number, changes: Changes = {}) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/service-items") return;
  url.searchParams.set("currentPage", String(currentPage));
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url.href);
}

function clearFilters() {
  updateList(1, { search: "", service_id: "" });
}

function ItemFilters({ search, parent, sort }: { search: string; parent: string; sort: string }) {
  const [draft, setDraft] = useState(search);
  const services = useServiceOptions();

  useEffect(() => { setDraft(search); }, [search]);

  useEffect(() => {
    if (draft.trim() === search) return;
    const timer = setTimeout(() => updateList(1, { search: draft.trim() }), 350);
    return () => clearTimeout(timer);
  }, [draft, search]);

  return (
    <>
      <div role="search" className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5 @min-[32rem]/main:grid-cols-[minmax(0,1fr)_11rem_auto] @min-[54rem]/main:flex @min-[54rem]/main:flex-1">
        <div className="relative col-span-2 min-w-0 flex-1 @min-[32rem]/main:col-span-1 @min-[54rem]/main:max-w-md">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search items by name or description"
            placeholder="Search name or description..."
            maxLength={255}
            className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) updateList(1, { search: draft.trim() });
            }}
          />
        </div>
        <Select
          value={parent || "all"}
          onValueChange={(value) => updateList(1, { service_id: value === "all" ? "" : value, search: draft.trim() })}
        >
          <SelectTrigger aria-label="Filter by service" className="w-full min-w-0 rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[40rem]/main:data-[size=default]:h-10 @min-[54rem]/main:w-48 [&>span]:truncate">
            <SelectValue>
              {parent ? services.names.get(parent) || (services.loading ? "Loading…" : "Unavailable service") : "All services"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All services</SelectItem>
            {Array.from(services.names, ([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          className="h-11 text-primary @min-[40rem]/main:h-10"
          disabled={!draft && !parent && !search}
          onClick={() => { setDraft(""); clearFilters(); }}
        >
          <X aria-hidden="true" /> Clear
        </Button>
      </div>
      <Select value={sort} onValueChange={(value) => updateList(1, { sort: value, search: draft.trim() })}>
        <SelectTrigger aria-label="Sort items" className="h-10 border-0 bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent">
          <ArrowUpDown aria-hidden="true" /><SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map(({ field, order, label }) => <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      {services.failed && <RecordLoadError message="Could not load all services." retry={services.retry} />}
    </>
  );
}

export default function ServiceItemsList() {
  const params = useSearchParams();
  const search = params.get("search")?.trim() ?? "";
  const id = params.get("service_id") ?? "";
  const parent = /^[1-9]\d*$/.test(id) ? id : "";
  const { field, order } = sorts.find((s) => `${s.field}:${s.order}` === params.get("sort")) ?? sorts[0];
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 10;
  const filters: CrudFilter[] = [];
  if (search) filters.push({ field: "search", operator: "contains", value: search });
  if (parent) filters.push({ field: "service_id", operator: "eq", value: parent });

  const { result, query } = useList<ServiceItem>({
    resource: "service-items",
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
      <WorkspaceBanner title="Service items" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/service-items/create"><Plus aria-hidden="true" /> New item</Link>
        </Button>
      </WorkspaceBanner>
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground" aria-label="Service items">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 pt-4 pb-2 @min-[40rem]/main:px-5 @min-[54rem]/main:flex @min-[54rem]/main:flex-wrap @min-[54rem]/main:p-5 [&>[role=search]]:col-span-2 [&>[role=alert]]:col-span-2 [&>[role=alert]]:w-full">
          <ItemFilters search={search} parent={parent} sort={`${field}:${order}`} />
          <span role="status" className="row-start-2 flex items-center gap-2 text-[13px] text-muted-foreground">
            {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {query.isSuccess && <>{result.total} item{result.total !== 1 && "s"}</>}
          </span>
        </div>
        {query.isError ? (
          <div className="px-4 pb-4"><RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className="space-y-5 border-t p-5">
            <span className="sr-only">Loading service items</span>
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 border-t px-4 py-16 text-center">
            <ListTree aria-hidden="true" className="size-6 text-primary" />
            <h2 className="font-semibold">{filters.length ? "No matching items" : "No service items yet"}</h2>
            {!!filters.length && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <ItemRows items={result.data} />
            <WorkspacePagination
              label="Service items pagination"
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
