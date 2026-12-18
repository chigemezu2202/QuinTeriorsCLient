"use client";

import type { CrudFilter, CrudSort } from "@refinedev/core";
import {
  ArrowDown, ArrowUp, ArrowUpDown, Inbox, LoaderCircle, Mail, Phone, Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, type ComponentType } from "react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { type Lead, leadErrorMessage, serviceId, serviceName } from "./lead";
import { LeadAvatar, LeadLoadError, LeadStatusBadge, LeadTime } from "./lead-display";
import { LeadFilters } from "./lead-filters";
import { LeadPagination } from "./lead-pagination";
import { useLeadServices } from "./use-lead-services";
import { useLeadsTable, type LeadResource } from "./use-leads-table";
import styles from "./leads-table.module.css";

export type LeadActionProps = Pick<Lead, "id" | "name">;

type LeadsTableProps = {
  resource: LeadResource;
  actions: ComponentType<LeadActionProps>;
};

const sortOptions = [
  { field: "created_at", order: "desc", label: "Newest first" },
  { field: "created_at", order: "asc", label: "Oldest first" },
  { field: "name", order: "asc", label: "Name A–Z" },
  { field: "name", order: "desc", label: "Name Z–A" },
  { field: "status", order: "asc", label: "Status A–Z" },
  { field: "status", order: "desc", label: "Status Z–A" },
] as const;

type SortingProps = { sort: CrudSort; onSort: (next: CrudSort) => void };

function MobileSort({ sort, onSort }: SortingProps) {
  return (
    <Select
      value={`${sort.field}:${sort.order}`}
      onValueChange={(value) => {
        const selected = sortOptions.find(({ field, order }) => value === `${field}:${order}`);
        if (selected) onSort({ field: selected.field, order: selected.order });
      }}
    >
      <SelectTrigger aria-label="Sort leads" className="border-none bg-transparent px-1 text-[13px] shadow-none dark:bg-transparent @min-[40rem]/main:hidden">
        <ArrowUpDown aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map(({ field, order, label }) => (
          <SelectItem key={label} value={`${field}:${order}`}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function TableHead({ sort, onSort }: SortingProps) {
  function sortable(field: string, label: string, area: string) {
    const order = sort.field === field ? sort.order : undefined;
    const next = order === "asc" ? "desc" : "asc";
    const Icon = order === "asc" ? ArrowUp : order === "desc" ? ArrowDown : ArrowUpDown;

    return (
      <th scope="col" className={area} aria-sort={order === "asc" ? "ascending" : order ? "descending" : "none"}>
        <button
          type="button"
          aria-label={`Sort by ${label} ${next === "asc" ? "ascending" : "descending"}`}
          className={cn("flex h-10 items-center gap-1.5 rounded-sm hover:text-foreground", order && "font-semibold text-primary")}
          onClick={() => onSort({ field, order: next })}
        >
          {label} <Icon aria-hidden="true" className="size-3.5" />
        </button>
      </th>
    );
  }

  return (
    <thead className="hidden bg-muted text-xs @min-[40rem]/main:block">
      <tr className={cn(styles.row, styles.heading, "[&>th]:font-normal")}>
        {sortable("name", "Name", styles.client)}
        <th scope="col" className={styles.phone}>
          <span className="@min-[62rem]/main:hidden">Contact</span>
          <span className="hidden @min-[62rem]/main:inline">Phone</span>
        </th>
        <th scope="col" className={cn(styles.email, "sr-only @min-[62rem]/main:not-sr-only")}>Email</th>
        <th scope="col" className={cn(styles.service, "sr-only @min-[62rem]/main:not-sr-only")}>Service</th>
        {sortable("status", "Status", styles.status)}
        {sortable("created_at", "Created at", styles.created)}
        <th scope="col" className={styles.actions}>Actions</th>
      </tr>
    </thead>
  );
}

type LeadRowProps = {
  lead: Lead;
  trash: boolean;
  actions: LeadsTableProps["actions"];
  services: ReturnType<typeof useLeadServices>;
};

function LeadRow({ lead, trash, actions: Actions, services }: LeadRowProps) {
  const name = serviceName(lead, services.names);
  const service = name || (!serviceId(lead) ? "—" : services.loading ? "Loading…" : "Unavailable");
  const client = (
    <>
      <LeadAvatar name={lead.name} className="@min-[40rem]/main:hidden @min-[62rem]/main:grid" />
      <span className="truncate" title={lead.name}>{lead.name}</span>
    </>
  );
  return (
    <tr className={cn(styles.row, "hover:bg-muted/50")}>
      <td className={cn(styles.client, "text-sm font-medium text-card-foreground")}>
        {trash ? (
          <div className="flex items-center gap-2.5">{client}</div>
        ) : (
          <Link className="flex items-center gap-2.5 hover:underline" href={`/leads/show/${lead.id}`}>{client}</Link>
        )}
      </td>
      <td className={styles.phone}>
        <a href={`tel:${lead.phone}`} className="flex items-center gap-2 hover:text-primary hover:underline">
          <Phone aria-hidden="true" className="size-3.5 shrink-0 text-primary @min-[40rem]/main:hidden" />
          <span className="truncate" title={lead.phone}>{lead.phone}</span>
        </a>
      </td>
      <td className={styles.email}>
        {lead.email ? (
          <a href={`mailto:${lead.email}`} className="flex items-center gap-2 hover:text-primary hover:underline">
            <Mail aria-hidden="true" className="size-3.5 shrink-0 text-primary @min-[40rem]/main:hidden" />
            <span className="truncate" title={lead.email}>{lead.email}</span>
          </a>
        ) : <span className="hidden @min-[40rem]/main:inline">—</span>}
      </td>
      <td className={cn(styles.service, "truncate")} title={name}>
        <span className="sr-only @min-[40rem]/main:hidden">Service </span>{service}
      </td>
      <td className={styles.status}><LeadStatusBadge status={lead.status} /></td>
      <td className={cn(styles.created, "whitespace-nowrap")}>
        <span className="sr-only @min-[40rem]/main:hidden">Created at </span>
        <LeadTime value={lead.created_at} dateOnly />
      </td>
      <td className={cn(styles.actions, trash && "[&>button]:h-10 [&>button]:w-full @min-[40rem]/main:[&>button]:h-9 @min-[40rem]/main:[&>button]:w-auto")}>
        <Actions id={lead.id} name={lead.name} />
      </td>
    </tr>
  );
}

export function LeadsTable({ resource, actions: Actions }: LeadsTableProps) {
  const table = useLeadsTable<Lead>(resource);
  const { filters, setFilters, sorters, setSorters, setCurrentPage, result, tableQuery } = table;
  const services = useLeadServices(result.data.map(serviceId));
  const trash = resource === "leads-trash";
  const Icon = trash ? Trash2 : Inbox;
  const applyFilters = useCallback((next: CrudFilter[]) => {
    setFilters(next, "replace");
    setCurrentPage(1);
  }, [setFilters, setCurrentPage]);

  function applySort(sort: CrudSort) {
    setSorters([sort]);
    setCurrentPage(1);
  }

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground" aria-label={trash ? "Deleted leads" : "Active leads"}>
      <div className="flex flex-col gap-2 px-4 pt-4 pb-2 @min-[40rem]/main:flex-row @min-[40rem]/main:items-center @min-[40rem]/main:gap-5 @min-[40rem]/main:p-5">
        <LeadFilters filters={filters} onApply={applyFilters} />
        <div className="flex shrink-0 items-center justify-between gap-2">
          <span role="status" className="flex items-center gap-2 text-[13px] text-muted-foreground">
            {tableQuery.isFetching && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {result.total != null && !tableQuery.isError && (
              <>{result.total} {trash && "deleted "}lead{result.total !== 1 && "s"}</>
            )}
          </span>
          <MobileSort sort={sorters[0]} onSort={applySort} />
        </div>
      </div>
      {services.failed && (
        <div className="px-4 pb-4">
          <LeadLoadError message="Some service names could not be loaded." retry={services.retry} />
        </div>
      )}
      {tableQuery.isError ? (
        <div className="px-4 pb-4">
          <LeadLoadError message={leadErrorMessage(tableQuery.error)} retry={tableQuery.refetch} />
        </div>
      ) : tableQuery.isPending ? (
        <div role="status" className="space-y-5 border-t p-5">
          <span className="sr-only">Loading leads</span>
          {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-11" />)}
        </div>
      ) : !result.data.length ? (
        <div className="flex flex-col items-center gap-3 border-t px-4 py-16 text-center">
          <Icon className="size-6 text-primary" aria-hidden="true" />
          <h2 className="font-semibold">
            {filters.length ? "No matching leads" : trash ? "Trash is empty" : "No leads yet"}
          </h2>
          {!!filters.length && (
            <Button type="button" variant="outline" onClick={() => applyFilters([])}>Clear filters</Button>
          )}
        </div>
      ) : (
        <>
          <table className="block w-full text-left text-[13px] text-muted-foreground">
            <TableHead sort={sorters[0]} onSort={applySort} />
            <tbody className="block">
              {result.data.map((lead) => (
                <LeadRow key={lead.id} lead={lead} trash={trash} actions={Actions} services={services} />
              ))}
            </tbody>
          </table>
          <LeadPagination
            currentPage={table.currentPage}
            pageCount={table.pageCount}
            pageSize={table.pageSize}
            setCurrentPage={setCurrentPage}
            setPageSize={(size) => { table.setPageSize(size); setCurrentPage(1); }}
          />
        </>
      )}
    </section>
  );
}
