import { useInfiniteList, type HttpError } from "@refinedev/core";
import { useEffect, useMemo } from "react";

type Service = { id: string | number; name: string };

// Forms need every option. The dashboard also needs the first page's total,
// even if none of the recent leads has a service.
type Options = {
  includeTotal?: boolean;
  errorNotification?: false | ((error?: HttpError) => { type: "error"; message: string });
};

export function useServiceOptions(ids?: string[], { includeTotal = false, errorNotification = false }: Options = {}) {
  const enabled = includeTotal || !ids || ids.some(Boolean);
  const { query } = useInfiniteList<Service>({
    resource: "services",
    pagination: { pageSize: 100 },
    queryOptions: { enabled, retry: false },
    errorNotification,
  });
  const { data, hasNextPage, isFetching, isError, fetchNextPage } = query;
  const names = useMemo(() => {
    const map = new Map<string, string>();
    for (const page of data?.pages ?? []) {
      for (const service of page.data) {
        if (service.name) map.set(String(service.id), service.name);
      }
    }
    return map;
  }, [data]);

  const missing = !ids || ids.some((id) => id && !names.has(id));
  const loadMore = enabled && missing && hasNextPage && !isError;
  useEffect(() => {
    if (loadMore && !isFetching) void fetchNextPage();
  }, [loadMore, isFetching, fetchNextPage, data?.pages.length]);

  return {
    names,
    total: data?.pages[0]?.total,
    pending: query.isPending,
    loading: enabled && missing && !isError && (isFetching || hasNextPage),
    failed: enabled && missing && isError,
    retry: () => query.isFetchNextPageError ? fetchNextPage() : query.refetch(),
  };
}
