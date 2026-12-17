import { useInfiniteList } from "@refinedev/core";
import { useEffect, useMemo } from "react";
import { leadErrorNotification } from "./lead";

type Service = { id: string | number; name: string };

// Forms need every option. Read-only views can stop once their IDs are resolved.
export function useLeadServices(ids?: string[]) {
  const enabled = !ids || ids.some(Boolean);
  const { query } = useInfiniteList<Service>({
    resource: "services",
    pagination: { pageSize: 100 },
    queryOptions: { enabled, retry: false },
    errorNotification: leadErrorNotification,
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
    loading: enabled && missing && !isError && (isFetching || hasNextPage),
    failed: enabled && missing && isError,
    retry: () => query.isFetchNextPageError ? fetchNextPage() : query.refetch(),
  };
}
