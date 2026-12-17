import {
  getDefaultFilter,
  parseTableParams,
  useTable,
  type BaseRecord,
  type CrudSort,
} from "@refinedev/core";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { leadErrorNotification } from "./lead";
import { buildFilters } from "./lead-filters";

export type LeadResource = "leads" | "leads-trash";

function readTableState(query: string) {
  const { parsedCurrentPage, parsedPageSize, parsedSorter, parsedFilters } =
    parseTableParams(query);
  const filters = Array.isArray(parsedFilters) ? parsedFilters : [];
  const search = getDefaultFilter("search", filters, "contains");
  const status = getDefaultFilter("status", filters);
  const sort = parsedSorter?.[0];
  const sorter: CrudSort = sort && ["name", "status", "created_at"].includes(sort.field)
    ? { field: sort.field, order: sort.order === "asc" ? "asc" : "desc" }
    : { field: "created_at", order: "desc" };

  return {
    currentPage: Number(parsedCurrentPage) > 0 ? Number(parsedCurrentPage) : 1,
    pageSize: Number(parsedPageSize) > 0 ? Number(parsedPageSize) : 10,
    filters: buildFilters(String(search ?? ""), String(status ?? "all")),
    sorters: [sorter],
  };
}

export function useLeadsTable<T extends BaseRecord>(resource: LeadResource) {
  const params = useSearchParams();
  const [initial] = useState(() => readTableState("?" + params.toString()));
  const table = useTable<T>({
    resource,
    syncWithLocation: false,
    errorNotification: leadErrorNotification,
    queryOptions: { retry: false },
    pagination: { mode: "server", currentPage: initial.currentPage, pageSize: initial.pageSize },
    filters: { mode: "server", initial: initial.filters },
    sorters: { mode: "server", initial: initial.sorters },
  });
  const {
    currentPage, pageSize, filters, sorters, pageCount, tableQuery,
    setCurrentPage, setPageSize, setFilters, setSorters,
  } = table;
  const pathname = resource === "leads-trash" ? "/leads/trash" : "/leads";

  // Restoring or deleting the last row may remove the current page.
  useEffect(() => {
    const lastPage = Math.max(1, pageCount);
    if (tableQuery.isSuccess && !tableQuery.isFetching && currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }, [currentPage, pageCount, setCurrentPage, tableQuery.isSuccess, tableQuery.isFetching]);

  // Keep Refine's URL format, but encode values such as "+" in email addresses.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.pathname !== pathname) return;
    const query = url.searchParams;
    for (const key of Array.from(query.keys())) {
      if (/^(filters|sorters?)\[/.test(key)) query.delete(key);
    }
    query.set("currentPage", String(currentPage));
    query.set("pageSize", String(pageSize));
    sorters.forEach(({ field, order }, i) => {
      query.set(`sorters[${i}][field]`, field);
      query.set(`sorters[${i}][order]`, order);
    });
    filters.forEach((filter, i) => {
      if (!("field" in filter)) return;
      query.set(`filters[${i}][field]`, filter.field);
      query.set(`filters[${i}][operator]`, filter.operator);
      query.set(`filters[${i}][value]`, String(filter.value));
    });
    if (url.href !== window.location.href) {
      window.history.replaceState(null, "", url.href);
    }
  }, [pathname, currentPage, pageSize, sorters, filters]);

  useEffect(() => {
    function restore() {
      if (window.location.pathname !== pathname) return;
      const state = readTableState(window.location.search);
      setCurrentPage(state.currentPage);
      setPageSize(state.pageSize);
      setFilters(state.filters, "replace");
      setSorters(state.sorters);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [pathname, setCurrentPage, setPageSize, setFilters, setSorters]);

  return table;
}
