import { LeadForm } from "../_components/lead-form";
import { LeadRecordLayout } from "../_components/lead-record-layout";

export default function LeadsCreate() {
  return (
    <LeadRecordLayout action="create">
      <LeadForm action="create" />
    </LeadRecordLayout>
  );
}
