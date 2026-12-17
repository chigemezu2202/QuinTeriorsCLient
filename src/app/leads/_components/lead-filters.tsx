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
      className="flex flex-wrap items-center gap-2 sm:gap-3"
    >
      <div className="relative w-full sm:max-w-sm sm:flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Search leads by name, email or status"
          placeholder="Search name, email or status..."
          className="pl-9"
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
        <SelectTrigger aria-label="Filter by status" className="flex-1 sm:w-44 sm:flex-none">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {statuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value[0].toUpperCase() + value.slice(1)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="outline"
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
