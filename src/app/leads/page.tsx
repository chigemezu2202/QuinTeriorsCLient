"use client";

import { useInvalidate } from "@refinedev/core";
import { Trash2 } from "lucide-react";
import Link from "next/link";

import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { Button } from "@/components/ui/button";
import { leadErrorNotification } from "./_components/lead";
import { LeadsTable, type LeadActionProps } from "./_components/leads-table";

function LeadActions({ id }: LeadActionProps) {
  const invalidate = useInvalidate();
  return (
    <div className="flex gap-2">
      <EditButton recordItemId={id} size="sm" />
      <ShowButton recordItemId={id} size="sm" />
      <DeleteButton
        recordItemId={id}
        size="sm"
        successNotification={{ type: "success", message: "Lead moved to Trash" }}
        errorNotification={leadErrorNotification}
        onSuccess={() => invalidate({ resource: "leads-trash", invalidates: ["list"] })}
      />
    </div>
  );
}

export default function LeadsList() {
  return (
    <ListView>
      <div className="flex items-end justify-between gap-2">
        <ListViewHeader headerClassName="justify-start gap-3" />
        <Button asChild variant="outline">
          <Link href="/leads/trash">
            <Trash2 aria-hidden="true" />
            Trash
          </Link>
        </Button>
      </div>
      <LeadsTable resource="leads" actions={LeadActions} />
    </ListView>
  );
}
