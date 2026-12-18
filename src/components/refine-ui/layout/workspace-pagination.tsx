import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type WorkspacePaginationProps = {
  label: string;
  currentPage: number;
  pageCount: number;
  pageSize: number;
  setPageSize: (size: number) => void;
  setCurrentPage: (page: number) => void;
};

export function WorkspacePagination({
  label, currentPage, pageCount, pageSize, setPageSize, setCurrentPage,
}: WorkspacePaginationProps) {
  const sizes = Array.from(new Set([10, 20, 30, 40, 50, pageSize])).sort((a, b) => a - b);
  const buttons = [
    { label: "first", icon: ChevronsLeft, page: 1 },
    { label: "previous", icon: ChevronLeft, page: currentPage - 1 },
    { label: "next", icon: ChevronRight, page: currentPage + 1 },
    { label: "last", icon: ChevronsRight, page: pageCount },
  ];

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t p-4 text-[13px] text-muted-foreground @min-[40rem]/main:px-5">
      <div className="flex items-center gap-2">
        <span>Rows per page</span>
        <Select value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value))}>
          <SelectTrigger aria-label="Rows per page" className="border-border shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {sizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <span className="tabular-nums @min-[32rem]/main:ml-auto" aria-live="polite">
        Page {currentPage} of {pageCount}
      </span>
      <nav aria-label={label} className="flex w-full justify-between gap-1 @min-[32rem]/main:w-auto">
        {buttons.map(({ label, page, icon: Icon }) => (
          <Button
            key={label}
            variant="outline"
            size="icon"
            className="size-10 border-border bg-card shadow-none @min-[40rem]/main:size-9"
            aria-label={`Go to ${label} page`}
            disabled={page === currentPage || page < 1 || page > pageCount}
            onClick={() => setCurrentPage(page)}
          >
            <Icon aria-hidden="true" />
          </Button>
        ))}
      </nav>
    </footer>
  );
}
