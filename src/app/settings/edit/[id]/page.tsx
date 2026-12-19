"use client";

import { useParams } from "next/navigation";
import Link from "next/link";

import { WorkspaceBanner } from "@/components/refine-ui/layout/workspace-banner";
import { RecordLoadError } from "@/components/refine-ui/layout/workspace-record";
import { settingsError, useSettings } from "../../_components/settings-data";
import { SettingsForm } from "../../_components/settings-form";

export default function SettingsEdit() {
  const { id } = useParams<{ id: string }>();
  const { result, query } = useSettings(true);

  if (result && String(result.id) === id) return <SettingsForm key={result.id} settings={result} />;

  return (
    <div className="flex flex-col gap-5">
      <WorkspaceBanner title="Edit settings" />
      {query.isError ? (
        <RecordLoadError message={settingsError(query.error)} retry={query.refetch} />
      ) : result ? (
        <p role="alert" className="rounded-xl border bg-card p-5 text-sm">
          This link does not match the current settings.{" "}
          <Link href="/settings" className="font-medium text-primary underline">Return to settings</Link>
        </p>
      ) : (
        <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">Loading settings…</p>
      )}
    </div>
  );
}
