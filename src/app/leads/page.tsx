"use client";

import { useInvalidate } from "@refinedev/core";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { WorkspaceBanner, bannerAction, bannerOutline } from "@/components/refine-ui/layout/workspace-banner";
import { Button } from "@/components/ui/button";
import { leadErrorNotification } from "./_components/lead";
import { LeadsTable, type LeadActionProps } from "./_components/leads-table";

const actionClass = "h-10 gap-1.5 px-2 text-[13px] text-muted-foreground @min-[40rem]/main:size-9 @min-[40rem]/main:p-0";

function LeadActions({ id, name }: LeadActionProps) {
  const invalidate = useInvalidate();
  return (
    <div className="flex items-center justify-between @min-[40rem]/main:justify-end">
      <ShowButton recordItemId={id} variant="ghost" className={actionClass} aria-label={`View ${name}`} title="View lead">
        <Eye aria-hidden="true" />
        <span className="@min-[40rem]/main:hidden">View</span>
      </ShowButton>
      <EditButton recordItemId={id} variant="ghost" className={actionClass} aria-label={`Edit ${name}`} title="Edit lead">
        <Pencil aria-hidden="true" />
        <span className="@min-[40rem]/main:hidden">Edit</span>
      </EditButton>
      <DeleteButton
        recordItemId={id}
        variant="ghost"
        className={`${actionClass} text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/10`}
        aria-label={`Move ${name} to Trash`}
        title="Move to Trash"
        successNotification={{ type: "success", message: "Lead moved to Trash" }}
        errorNotification={leadErrorNotification}
        onSuccess={() => invalidate({ resource: "leads-trash", invalidates: ["list"] })}
      >
        <Trash2 aria-hidden="true" />
        <span className="@min-[40rem]/main:hidden">Trash</span>
      </DeleteButton>
    </div>
  );
}

export default function LeadsList() {
  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Client leads">
        <Button asChild variant="outline" className={bannerOutline}>
          <Link href="/leads/trash"><Trash2 aria-hidden="true" /> Trash</Link>
        </Button>
        <Button asChild className={bannerAction}>
          <Link href="/leads/create"><Plus aria-hidden="true" /> New lead</Link>
        </Button>
      </WorkspaceBanner>
      <LeadsTable resource="leads" actions={LeadActions} />
    </div>
  );
}
