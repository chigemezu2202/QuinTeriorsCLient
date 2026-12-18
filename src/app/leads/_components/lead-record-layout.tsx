import { RecordLayout, type RecordLayoutProps } from "@/components/refine-ui/layout/workspace-record";

export { RecordPanel as LeadPanel, recordGrid } from "@/components/refine-ui/layout/workspace-record";

export function LeadRecordLayout(props: Pick<RecordLayoutProps, "action" | "children">) {
  return <RecordLayout {...props} resource="leads" label="lead" />;
}
