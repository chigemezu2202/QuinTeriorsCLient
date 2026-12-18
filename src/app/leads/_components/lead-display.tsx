import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LeadStatus } from "./lead";

const statusStyles = {
  new: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  contacted: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  closed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
};

export { ClientAvatar as LeadAvatar } from "@/components/refine-ui/layout/workspace-indicators";

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <Badge variant="outline" className={cn("rounded-full border-0 px-2.5 py-1 font-normal capitalize", statusStyles[status])}>
      {status}
    </Badge>
  );
}

export {
  RecordTime as LeadTime,
  RecordLoadError as LeadLoadError,
} from "@/components/refine-ui/layout/workspace-record";
