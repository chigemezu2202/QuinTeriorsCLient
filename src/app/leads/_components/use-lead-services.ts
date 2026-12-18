import { useServiceOptions } from "@/app/services/_components/use-service-options";
import { leadErrorNotification } from "./lead";

export function useLeadServices(ids?: string[], { includeTotal = false } = {}) {
  return useServiceOptions(ids, { includeTotal, errorNotification: includeTotal ? false : leadErrorNotification });
}
