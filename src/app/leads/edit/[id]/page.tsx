import { LeadForm } from "../../_components/lead-form";
import { LeadRecordLayout } from "../../_components/lead-record-layout";

export default function LeadsEdit() {
  return (
    <LeadRecordLayout action="edit">
      <LeadForm action="edit" />
    </LeadRecordLayout>
  );
}
