"use client";

import type { CrudFilter } from "@refinedev/core";
import {
  createColumnHelper,
  functionalUpdate,
  getCoreRowModel,
  useReactTable,
  type Column,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useCallback, useMemo, type ComponentType } from "react";

import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { Button } from "@/components/ui/button";
import { type Lead, leadErrorMessage, serviceId, serviceName } from "./lead";
import { LeadLoadError, LeadStatusBadge, LeadTime } from "./lead-display";
import { useLeadServices } from "./use-lead-services";
import { LeadFilters } from "./lead-filters";
import { useLeadsTable, type LeadResource } from "./use-leads-table";

const column = createColumnHelper<Lead>();

function SortHeader({ column, label }: { column: Column<Lead>; label: string }) {
  const order = column.getIsSorted();
  const Icon = order === "asc" ? ArrowUp : order === "desc" ? ArrowDown : ArrowUpDown;
  const action = `Sort by ${label} ${order === "asc" ? "descending" : "ascending"}`;

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="-ml-2 gap-1.5 px-2 has-[>svg]:px-2"
      aria-label={action}
      title={action}
      onClick={column.getToggleSortingHandler()}
    >
      {label}
      <Icon aria-hidden="true" className={order ? "text-foreground" : "text-muted-foreground"} />
    </Button>
  );
}

export type LeadActionProps = { id: Lead["id"] };

type LeadsTableProps = {
  resource: LeadResource;
  actions: ComponentType<LeadActionProps>;
};

export function LeadsTable({ resource, actions: Actions }: LeadsTableProps) {
  const refineCore = useLeadsTable<Lead>(resource);
  const { filters, setFilters, sorters, setSorters, setCurrentPage, result } = refineCore;
  const services = useLeadServices(result.data.map(serviceId));
  const { names, loading } = services;
  const { tableQuery } = refineCore;

  const applyFilters = useCallback((next: CrudFilter[]) => {
    setFilters(next, "replace");
    setCurrentPage(1);
  }, [setFilters, setCurrentPage]);

  const columns = useMemo(() => [
    column.accessor("name", {
      header: ({ column }) => <SortHeader column={column} label="Name" />,
      size: 170,
    }),
    column.accessor("phone", { header: "Phone", enableSorting: false }),
    column.accessor("email", {
      header: "Email",
      enableSorting: false,
      cell: ({ getValue }) => getValue() || "—",
      size: 205,
    }),
    column.accessor("service_id", {
      header: "Service",
      enableSorting: false,
      size: 230,
      cell: ({ row }) => {
        const name = serviceName(row.original, names);
        if (name) return <span title={name}>{name}</span>;
        if (!serviceId(row.original)) return "—";
        return loading ? "Loading..." : "Unavailable";
      },
    }),
    column.accessor("status", {
      header: ({ column }) => <SortHeader column={column} label="Status" />,
      size: 115,
      cell: ({ getValue }) => <LeadStatusBadge status={getValue()} />,
    }),
    column.accessor("created_at", {
      header: ({ column }) => <SortHeader column={column} label="Created At" />,
      size: 140,
      cell: ({ getValue }) => <LeadTime value={getValue()} dateOnly />,
    }),
    column.display({
      id: "actions",
      header: "Actions",
      size: resource === "leads-trash" ? 145 : 290,
      cell: ({ row }) => <Actions id={row.original.id} />,
    }),
  ], [names, loading, resource, Actions]);

  // Refine owns the server query. The search filter spans multiple columns.
  const sorting = sorters.map(({ field, order }) => ({ id: field, desc: order === "desc" }));
  const reactTable = useReactTable({
    columns,
    data: result.data,
    getRowId: (lead) => String(lead.id),
    getCoreRowModel: getCoreRowModel(),
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,
    enableMultiSort: false,
    enableSortingRemoval: false,
    sortDescFirst: false,
    state: { sorting },
    onSortingChange: (update) => {
      const [sort] = functionalUpdate(update, sorting);
      if (!sort) return;
      setSorters([{ field: sort.id, order: sort.desc ? "desc" : "asc" }]);
      setCurrentPage(1);
    },
  });

  return (
    <>
      <LeadFilters filters={filters} onApply={applyFilters} />
      {services.failed && (
        <LeadLoadError message="Some service names could not be loaded." retry={services.retry} />
      )}
      {tableQuery.isError ? (
        <LeadLoadError message={leadErrorMessage(tableQuery.error)} retry={tableQuery.refetch} />
      ) : (
        <DataTable
          table={{
            reactTable,
            refineCore: {
              ...refineCore,
              setPageSize: (size) => {
                refineCore.setPageSize(size);
                setCurrentPage(1);
              },
            },
          }}
        />
      )}
    </>
  );
}
