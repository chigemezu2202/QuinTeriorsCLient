"use client";

import { getDefaultFilter, type CrudFilter } from "@refinedev/core";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { statuses } from "./lead";

type LeadFiltersProps = {
  filters: CrudFilter[];
  onApply: (filters: CrudFilter[]) => void;
};

export function buildFilters(search: string, status: string) {
  const filters: CrudFilter[] = [];
  if (search.trim()) {
    filters.push({ field: "search", operator: "contains", value: search.trim() });
  }
  if (statuses.some((value) => value === status)) {
    filters.push({ field: "status", operator: "eq", value: status });
  }
  return filters;
}

export function LeadFilters({ filters, onApply }: LeadFiltersProps) {
  const appliedSearch = String(getDefaultFilter("search", filters, "contains") ?? "");
  const status = String(getDefaultFilter("status", filters) ?? "all");
  const [search, setSearch] = useState(appliedSearch);

  useEffect(() => {
    setSearch(appliedSearch);
  }, [appliedSearch]);

  useEffect(() => {
    if (search.trim() === appliedSearch) return;
    const timer = setTimeout(() => onApply(buildFilters(search, status)), 350);
    return () => clearTimeout(timer);
  }, [appliedSearch, search, status, onApply]);

  return (
    <div
      role="search"
      aria-label="Filter leads"
      className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 @min-[36rem]/main:flex @min-[36rem]/main:gap-3"
    >
      <div className="relative col-span-2 min-w-0 flex-1 @min-[40rem]/main:max-w-md">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Search leads by name, email or status"
          placeholder="Search name, email or status..."
          className="h-11 rounded-lg border-border bg-muted/50 pl-9 shadow-none @min-[40rem]/main:h-10"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              onApply(buildFilters(search, status));
            }
          }}
        />
      </div>
      <Select
        value={status}
        onValueChange={(value) => onApply(buildFilters(search, value))}
      >
        <SelectTrigger aria-label="Filter by status" className="w-full rounded-lg border-border shadow-none data-[size=default]:h-11 @min-[36rem]/main:w-40 @min-[40rem]/main:data-[size=default]:h-10">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {statuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value[0].toUpperCase() + value.slice(1)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="ghost"
        className="h-11 text-primary @min-[40rem]/main:h-10"
        disabled={!search && !filters.length}
        onClick={() => {
          setSearch("");
          onApply([]);
        }}
      >
        <X aria-hidden="true" />
        Clear
      </Button>
    </div>
  );
}
