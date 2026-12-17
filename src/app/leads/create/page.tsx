"use client";

import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
import { LeadForm } from "../_components/lead-form";

export default function LeadsCreate() {
  return (
    <CreateView>
      <CreateViewHeader />
      <LeadForm action="create" />
    </CreateView>
  );
}
