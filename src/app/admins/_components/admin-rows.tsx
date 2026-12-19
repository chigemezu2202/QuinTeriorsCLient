import { useDelete, useInvalidate } from "@refinedev/core";
import Link from "next/link";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { type Administrator, type AdminProfile, adminError } from "./admin-data";
import { AdminIdentity, RoleBadge } from "./admin-display";

const columns = "@min-[40rem]/main:grid-cols-[minmax(0,1fr)_7.5rem_7.25rem_6.75rem] @min-[55rem]/main:grid-cols-[minmax(0,1fr)_9rem_10rem_8rem_6.75rem]";

function AdminActions({ record, viewer }: { record: Administrator; viewer: AdminProfile }) {
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });
  const manager = viewer.role === "super_admin";

  function remove() {
    mutate({
      resource: "admins",
      id: record.id,
      invalidates: ["all"],
      successNotification: { type: "success", message: "Administrator deleted" },
      errorNotification: (error) => ({ type: "error", message: adminError(error) }),
    }, {
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource: "admins", invalidates: ["all"] });
        if (error.response?.status === 403) void invalidate({ resource: "auth", invalidates: ["detail"], id: "me" });
      },
    });
  }

  return (
    <WorkspaceActions
      resource="admins"
      id={record.id}
      label="admin"
      name={record.email}
      canEdit={manager}
      canDelete={manager && viewer.id !== record.id}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription="This permanently deletes the account and ends its sessions. Files uploaded by this administrator will remain in the media library."
    />
  );
}

export function AdminRows({ records, viewer }: { records: Administrator[]; viewer: AdminProfile }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden min-h-11 items-center gap-3 border-t bg-muted px-5 text-xs text-muted-foreground @min-[40rem]/main:grid ${columns}`}>
        <span>Administrator</span>
        <span>Role</span>
        <span>Last login</span>
        <span className="hidden @min-[55rem]/main:block">Created at</span>
        <span className="text-center">Actions</span>
      </div>
      <ul>
        {records.map((record) => (
          <li
            key={record.id}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t px-4 pt-4 pb-2 text-[13px] text-muted-foreground hover:bg-muted/50 @min-[40rem]/main:px-5 @min-[40rem]/main:py-4 ${columns}`}
          >
            <Link href={`/admins/show/${record.id}`} className="group col-span-2 min-w-0 @min-[40rem]/main:col-span-1">
              <AdminIdentity pending={!!record.verification_required} email={record.email} self={viewer.id === record.id} />
            </Link>
            <RoleBadge role={record.role} />
            <div className="text-right text-xs @min-[40rem]/main:text-left @min-[40rem]/main:text-[13px]">
              <span className="block @min-[40rem]/main:sr-only">Last login </span>
              {record.last_login ? <RecordTime value={record.last_login} dateOnly /> : "No login recorded"}
            </div>
            <div className="hidden @min-[55rem]/main:block">
              <span className="sr-only">Created at </span>
              <RecordTime value={record.created_at} dateOnly />
            </div>
            <AdminActions record={record} viewer={viewer} />
          </li>
        ))}
      </ul>
    </>
  );
}
