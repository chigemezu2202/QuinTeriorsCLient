"use client";

import React, { useState } from "react";
import { useTable } from "@refinedev/react-table";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { dataProvider } from "@/providers/data-provider";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { RestoreButton } from "@/components/refine-ui/buttons/restore";

type Lead = {
  id: number;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  service_id?: number;
  status?: string;
  deleted_at?: string;
};

export default function LeadsTrashPage() {
  const queryClient = useQueryClient();

  // 🌟 1. Track search string changes locally first
  const [searchVal, setSearchVal] = useState("");

  const restoreMutation = useMutation({
    mutationFn: async (id: number) => {
      return dataProvider.restoreLead(id);
    },
    onSuccess: async () => {
      await table.refineCore.tableQuery.refetch();
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    }
  });

  const columns = React.useMemo(() => {
    const columnHelper = createColumnHelper<Lead>();
    return [
      columnHelper.accessor("name", { id: "name", header: "Name", enableSorting: true }),
      columnHelper.accessor("phone", { id: "phone", header: "Phone", enableSorting: true }),
      columnHelper.accessor("email", { id: "email", header: "Email", enableSorting: true }),
      columnHelper.accessor("status", { id: "status", header: "Status", enableSorting: true }),
      columnHelper.accessor("deleted_at", {
        id: "deleted_at",
        header: "Deleted At",
        enableSorting: true,
        cell: ({ getValue }) => getValue() ? new Date(getValue() as string).toLocaleString() : "-",
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <RestoreButton onRestore={() => restoreMutation.mutate(Number(row.original.id))} />
        ),
      }),
    ];
  }, [restoreMutation]);

  // 🌟 2. Headless Refine Table Hook Configuration
  const table = useTable({
    columns,
    refineCoreProps: {
      resource: "leads-trash",
      syncWithLocation: false, // Prevents browser URL parameters from overriding state
      pagination: {
        currentPage: 1,
        pageSize: 10,
        mode: "server",
      },
      sorters: {
        initial: [{ field: "deleted_at", order: "desc" }],
        mode: "server",
      },
    },
  });

  return (
    <ListView>
      <div className="flex justify-between items-center mb-4">
        <ListViewHeader />
        <h2 className="text-muted-foreground">Deleted Leads</h2>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          const typedSearch = (formData.get("trash-search") as string) || "";

          // 🌟 THE FIX: Pass "merge" as the second argument. 
          // This tells Refine to cleanly overwrite state instead of triggering a fallback synchronization pass.
          table.refineCore.setFilters([
            {
              field: "search",
              operator: "contains",
              value: typedSearch.trim() ? typedSearch.trim() : undefined,
            },
          ], "merge");
        }}
        className="flex gap-2 mb-4"
      >
        <input
          type="text"
          name="trash-search"
          placeholder="Search name, phone, or email..."
          className="border p-2 rounded w-72 text-sm focus:outline-none focus:ring-2 focus:ring-primary text-black bg-white"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-opacity-95"
        >
          Search
        </button>

        <button
          type="button"
          onClick={() => {
            // 🌟 Clean up the input field element
            const elements = document.getElementsByName("trash-search");
            if (elements.length > 0) {
              (elements[0] as HTMLInputElement).value = "";
            }

            // 🌟 Explicitly clear using "merge" behavior
            table.refineCore.setFilters([], "merge");
          }}
          className="border border-gray-300 text-gray-700 px-3 py-2 rounded text-sm font-medium hover:bg-gray-50"
        >
          Clear
        </button>
      </form>



      <DataTable table={table} />
    </ListView>
  );
}
