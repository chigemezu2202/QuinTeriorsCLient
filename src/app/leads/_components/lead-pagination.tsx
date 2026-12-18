import { WorkspacePagination, type WorkspacePaginationProps } from "@/components/refine-ui/layout/workspace-pagination";

export function LeadPagination(props: Omit<WorkspacePaginationProps, "label">) {
  return <WorkspacePagination {...props} label="Leads pagination" />;
}
