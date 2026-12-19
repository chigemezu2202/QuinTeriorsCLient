"use client";

import { useShow } from "@refinedev/core";
import { Clock3, UserRound } from "lucide-react";

import { RecordLayout, RecordLoadError, RecordPanel, RecordTime, recordGrid } from "@/components/refine-ui/layout/workspace-record";
import { type Administrator, adminError, useCurrentAdmin } from "../../_components/admin-data";
import { AdminIdentity, RoleBadge } from "../../_components/admin-display";

export default function AdminsShow() {
  const viewer = useCurrentAdmin();
  const { result: record, query } = useShow<Administrator>({
    resource: "admins",
    queryOptions: { retry: false },
    errorNotification: false,
  });

  return (
    <RecordLayout resource="admins" label="admin" title="Administrator details" action="show" canEdit={viewer.result?.role === "super_admin"}>
      {query.isError ? (
        <RecordLoadError message={adminError(query.error)} retry={query.refetch} />
      ) : viewer.query.isError ? (
        <RecordLoadError message={adminError(viewer.query.error)} retry={viewer.query.refetch} />
      ) : !record || !viewer.result ? (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading administrator…</p>
      ) : (
        <div className={recordGrid}>
          <RecordPanel title="Account" icon={UserRound}>
            <AdminIdentity pending={!!record.verification_required} email={record.email} self={viewer.result.id === record.id} />
            <div className="flex items-center justify-between gap-3 border-t pt-4">
              <span className="text-sm text-muted-foreground">Role</span>
              <RoleBadge role={record.role} />
            </div>
          </RecordPanel>
          <RecordPanel title="Activity" icon={Clock3}>
            <dl className="grid gap-5 text-sm">
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Last login</dt>
                <dd>{record.last_login ? <RecordTime value={record.last_login} /> : "No login recorded"}</dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs text-muted-foreground">Created at</dt>
                <dd><RecordTime value={record.created_at} /></dd>
              </div>
            </dl>
          </RecordPanel>
        </div>
      )}
    </RecordLayout>
  );
}
