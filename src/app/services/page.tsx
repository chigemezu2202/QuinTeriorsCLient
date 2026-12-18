"use client";

import { useList } from "@refinedev/core";
import { Layers, LoaderCircle, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { WorkspaceBanner, bannerAction } from "@/components/refine-ui/layout/workspace-banner";
import { WorkspacePagination } from "@/components/refine-ui/layout/workspace-pagination";
import { RecordLoadError } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { type Service, serviceErrorMessage } from "./_components/service";
import { ServiceRows } from "./_components/service-row";

function updateList(currentPage: number, changes?: { pageSize?: number; category?: string }) {
  const url = new URL(window.location.href);
  if (url.pathname !== "/services") return;
  url.searchParams.set("currentPage", String(currentPage));
  if (changes?.pageSize) url.searchParams.set("pageSize", String(changes.pageSize));
  if (changes?.category !== undefined) {
    if (changes.category) url.searchParams.set("category", changes.category);
    else url.searchParams.delete("category");
  }
  window.history.replaceState(null, "", url.href);
}

function ServiceSearch({ category }: { category: string }) {
  const [search, setSearch] = useState(category);

  useEffect(() => { setSearch(category); }, [category]);

  useEffect(() => {
    if (search.trim() === category) return;
    const timer = setTimeout(() => updateList(1, { category: search.trim() }), 350);
    return () => clearTimeout(timer);
  }, [category, search]);

  return (
    <div role="search" className="flex min-w-0 flex-1 items-center gap-2">
      <div className="relative min-w-0 flex-1 @min-[40rem]/main:max-w-md">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search services by name or description"
          placeholder="Search name or description..."
          className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) updateList(1, { category: search.trim() });
          }}
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        aria-label="Clear search"
        className="h-11 text-primary @min-[40rem]/main:h-10"
        disabled={!search && !category}
        onClick={() => {
          setSearch("");
          updateList(1, { category: "" });
        }}
      >
        <X aria-hidden="true" /> <span className="hidden @min-[28rem]/main:inline">Clear</span>
      </Button>
    </div>
  );
}

export default function ServicesList() {
  const params = useSearchParams();
  const category = params.get("category")?.trim() ?? "";
  const page = Number(params.get("currentPage"));
  const size = Number(params.get("pageSize"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const pageSize = Number.isInteger(size) && size > 0 && size <= 100 ? size : 10;
  const { result, query } = useList<Service>({
    resource: "services",
    pagination: { currentPage, pageSize, mode: "server" },
    filters: category ? [{ field: "search", operator: "contains", value: category }] : [],
    queryOptions: { retry: false },
    errorNotification: false,
  });
  const pageCount = Math.max(1, Math.ceil((result.total ?? 0) / pageSize));

  useEffect(() => {
    if (query.isSuccess && !query.isFetching && currentPage > pageCount) updateList(pageCount);
  }, [currentPage, pageCount, query.isFetching, query.isSuccess]);

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Services" eyebrow={<>QuinTeriors <span aria-hidden="true">/</span> Website</>}>
        <Button asChild className={bannerAction}>
          <Link href="/services/create"><Plus aria-hidden="true" /> New service</Link>
        </Button>
      </WorkspaceBanner>
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground" aria-label="Services">
        <div className="flex flex-col gap-3 p-4 @min-[32rem]/main:flex-row @min-[32rem]/main:items-center @min-[40rem]/main:p-5">
          <ServiceSearch category={category} />
          <span role="status" className="flex shrink-0 items-center gap-2 text-[13px] text-muted-foreground">
            {query.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {query.isSuccess && <>{result.total} service{result.total !== 1 && "s"}</>}
          </span>
        </div>
        {query.isError ? (
          <div className="px-4 pb-4"><RecordLoadError message={serviceErrorMessage(query.error)} retry={query.refetch} /></div>
        ) : query.isPending ? (
          <div role="status" className="space-y-5 border-t p-5">
            <span className="sr-only">Loading services</span>
            {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : !result.data.length ? (
          <div className="flex flex-col items-center gap-3 border-t px-4 py-16 text-center">
            <Layers className="size-6 text-primary" aria-hidden="true" />
            <h2 className="font-semibold">{category ? "No matching services" : "No services yet"}</h2>
            {category && <Button variant="outline" onClick={() => updateList(1, { category: "" })}>Clear filters</Button>}
          </div>
        ) : (
          <>
            <ServiceRows services={result.data} />
            <WorkspacePagination
              label="Services pagination"
              currentPage={currentPage}
              pageCount={pageCount}
              pageSize={pageSize}
              setCurrentPage={(page) => updateList(page)}
              setPageSize={(size) => updateList(1, { pageSize: size })}
            />
          </>
        )}
      </section>
    </div>
  );
}
