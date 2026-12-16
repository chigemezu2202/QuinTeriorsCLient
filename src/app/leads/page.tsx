"use client";

import { useList, useOne } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import { createColumnHelper } from "@tanstack/react-table";
import React from "react";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";

type Service = {
  id: string | number;
  name: string | null;
};

type Leads = {
  id: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  message?: string | null;
  service_id?: Service["id"] | null;
  status?: string | number;
};

function ServiceNameById({ id }: { id: string }) {
  const { result: service, query } = useOne<Service>({
    resource: "services",
    id,
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return query.isLoading ? "Loading..." : service?.name || "—";
}

export default function LeadsList() {
  const {
    result: { data: services, total: serviceCount = 0 },
    query: { isLoading: servicesLoading },
  } = useList<Service>({
    resource: "services",
    pagination: { pageSize: 100 },
  });

  const columns = React.useMemo(() => {
    const columnHelper = createColumnHelper<Leads>();
    const serviceNames = new Map(services.map(({ id, name }) => [String(id), name]));

    return [
      columnHelper.accessor('name', {
        id: 'name',
        header: 'Name',
        enableSorting: true,
      }),
      columnHelper.accessor('phone', {
        id: 'phone',
        header: 'Phone',
        enableSorting: true,
      }),
      columnHelper.accessor('email', {
        id: 'email',
        header: 'Email',
        enableSorting: true,
      }),
      columnHelper.accessor('message', {
        id: 'message',
        header: 'Message',
        enableSorting: true,
      }),
      columnHelper.accessor('service_id', {
        id: 'service_id',
        header: 'Service',
        enableSorting: true,
        cell: ({ getValue }) => {
          const serviceId = getValue();
          if (serviceId == null || serviceId === "") return "—";
          if (servicesLoading) return "Loading...";

          const id = String(serviceId);
          if (!serviceNames.has(id) && services.length < serviceCount) {
            return <ServiceNameById id={id} />;
          }
          return serviceNames.get(id) || "—";
        },
      }),
      columnHelper.accessor('status', {
        id: 'status',
        header: 'Status',
        enableSorting: true,
      }),

      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-2">
            <EditButton recordItemId={row.original.id} size="sm" />
            <ShowButton recordItemId={row.original.id} size="sm" />
            <DeleteButton recordItemId={row.original.id} size="sm" />
          </div>
        ),
        enableSorting: false,
        size: 290,
      }),
    ];
  }, [services, serviceCount, servicesLoading]);

  const table = useTable({
    columns,
    refineCoreProps: {
      resource: "leads",
      syncWithLocation: true,
      pagination: {
        currentPage: 1, // Use 'current' (or 'currentPage' depending on version)
        pageSize: 10,
        mode: "server", // Ensures pagination logic is active
      },
      sorters: {
        initial: [
          {
            field: "id",
            order: "desc",
          },
        ],
        mode: "server", // 👈 Crucial to trigger database ORDER BY clauses
      },
    }
  });

  return (
    <ListView>
      <div className="flex justify-between items-center mb-4">
        <ListViewHeader />

        <Link href="/leads/trash">
          <Button variant="outline">
            Trash
          </Button>
        </Link>
      </div>
      <DataTable table={table} />
    </ListView>
  );
}
