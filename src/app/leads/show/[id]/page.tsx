"use client";

import { useInfiniteList, useShow } from "@refinedev/core";
import { useEffect } from "react";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Service = { id: string | number; name: string | null };

export default function LeadsShow() {
  const { result: record, query: { isLoading } } = useShow({ resource: "leads" });
  const serviceId = record?.service_id ?? record?.service?.id;
  const serviceName = record?.service?.name || record?.service_name;
  const needsService = !serviceName && serviceId != null && serviceId !== "";
  const {
    query: { data, hasNextPage, fetchNextPage, isFetching, isError },
  } = useInfiniteList<Service>({
    resource: "services",
    pagination: { pageSize: 100 },
    queryOptions: { enabled: needsService },
  });

  const service = data?.pages
    .flatMap((page) => page.data)
    .find((item) => String(item.id) === String(serviceId));
  const serviceIsLoading = needsService && !service && !isError && (isFetching || hasNextPage);

  // The API exposes the service names through the paginated collection.
  useEffect(() => {
    if (serviceIsLoading && hasNextPage && !isFetching) {
      void fetchNextPage();
    }
  }, [serviceIsLoading, hasNextPage, isFetching, fetchNextPage]);

  return (
    <ShowView>
      <ShowViewHeader />
<div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{record?.name || record?.id}</CardTitle>
            <CardDescription>
              <div className="flex items-center gap-4">
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Name</h4>
              <p className="text-sm text-muted-foreground">{record?.name ?? '-'}</p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Phone</h4>
              <p className="text-sm text-muted-foreground">{record?.phone ?? '-'}</p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Email</h4>
              <p className="text-sm text-muted-foreground">{record?.email ?? '-'}</p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Message</h4>
              <div className="prose prose-sm max-w-none text-muted-foreground">{record?.message || '-'}</div>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Service</h4>
              <p className="text-sm text-muted-foreground">
                {isLoading || serviceIsLoading ? "Loading..." : serviceName || service?.name || "—"}
              </p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-2">Status</h4>
              <p className="text-sm text-muted-foreground">{record?.status ?? '-'}</p>
            </div>

          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
