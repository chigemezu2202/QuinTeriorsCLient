"use client";

import { useInvalidate, useNotification, useOnError } from "@refinedev/core";
import { useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { RestoreButton } from "@/components/refine-ui/buttons/restore";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { dataProvider } from "@/providers/data-provider";
import { LeadsTable, type LeadActionProps } from "../_components/leads-table";

type RestoreError = {
  statusCode?: number;
  response?: { status: number; data?: { error?: string } };
};

function RestoreLead({ id }: LeadActionProps) {
  const invalidate = useInvalidate();
  const { open } = useNotification();
  const { mutate: handleAuthError } = useOnError();

  const refreshLists = () =>
    Promise.all([
      invalidate({ resource: "leads-trash", invalidates: ["list"] }),
      invalidate({ resource: "leads", invalidates: ["list"] }),
    ]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => dataProvider.restoreLead(Number(id)),
    // Report offline failures immediately instead of queuing a restore for later.
    networkMode: "always",
    retry: false,
    onSuccess: async () => {
      await refreshLists();
      open?.({ type: "success", message: "Lead restored" });
    },
    onError: async (error: RestoreError) => {
      const status = error.response?.status ?? error.statusCode;

      if (status === 401) {
        open?.({ type: "error", message: "Your session has expired. Please sign in again." });
        handleAuthError(error.response ? error : { response: { status } });
        return;
      }

      if (status === 404) {
        open?.({ type: "error", message: "This lead is no longer in Trash." });
        await refreshLists();
        return;
      }

      const message = error.response?.data?.error;
      if (status === 400 && typeof message === "string" && message.trim()) {
        open?.({ type: "error", message });
        return;
      }

      open?.({
        type: "error",
        message: status
          ? "Could not restore this lead. Please try again."
          : "Could not reach the server. Check your connection and try again.",
      });
    },
  });

  return <RestoreButton onRestore={() => mutate()} isPending={isPending} />;
}

export default function LeadsTrashPage() {
  return (
    <ListView>
      <div className="flex items-end justify-between gap-2">
        <ListViewHeader title="Lead Trash" canCreate={false} />
        <Badge variant="secondary" className="mb-1 gap-1.5 px-3 py-1">
          <Trash2 aria-hidden="true" />
          Deleted Leads
        </Badge>
      </div>
      <LeadsTable resource="leads-trash" actions={RestoreLead} />
    </ListView>
  );
}
