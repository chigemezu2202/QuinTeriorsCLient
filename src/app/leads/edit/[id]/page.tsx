"use client";

import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { LeadForm } from "../../_components/lead-form";

export default function LeadsEdit() {
  return (
    <EditView>
      <EditViewHeader />
      <LeadForm action="edit" />
    </EditView>
  );
}
