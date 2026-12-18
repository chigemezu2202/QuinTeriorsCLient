"use client";

import { useUpdate } from "@refinedev/core";
import { Check, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { RecordPanel } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileRecord } from "../../_components/file-record";
import { type MediaFile, mediaError } from "../../_components/media";

function RenameForm({ file }: { file: MediaFile }) {
  const router = useRouter();
  const original = file.file_name || "";
  const dot = original.lastIndexOf(".");
  const extension = dot > 0 ? original.slice(dot) : "";
  const [name, setName] = useState(dot > 0 ? original.slice(0, dot) : original);
  const [error, setError] = useState("");
  const { mutate, mutation } = useUpdate({ mutationOptions: { retry: false, networkMode: "always" } });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const stem = name.trim();
    if (!stem || /^\.+$/.test(stem) || /[\\/]/.test(stem) || /\p{Cc}/u.test(stem)) {
      setError("Enter a file name without a path.");
      return;
    }
    setError("");
    mutate({
      resource: "uploads",
      id: file.id,
      values: { file_name: stem + extension },
      successNotification: { type: "success", message: "File renamed" },
      errorNotification: false,
    }, {
      onSuccess: () => router.replace("/uploads/show/" + file.id),
      onError: (failure) => setError(mediaError(failure)),
    });
  }

  return (
    <RecordPanel title="File name" icon={Pencil}>
      <form className="grid min-w-0 gap-5" onSubmit={submit}>
        <div className="grid min-w-0 gap-2">
          <label htmlFor="file-name" className="text-sm font-medium">Name</label>
          <div className="flex min-w-0 items-center gap-2">
            <Input id="file-name" name="file_name" value={name} maxLength={255 - extension.length} disabled={mutation.isPending}
              className="h-11 min-w-0 rounded-lg shadow-none" aria-describedby="name-help" aria-invalid={!!error}
              onChange={(event) => { setName(event.target.value); setError(""); }} />
            {extension && <span className="max-w-[35%] shrink-0 truncate text-sm text-muted-foreground">{extension}</span>}
          </div>
          <p id="name-help" className="text-[13px] leading-5 text-muted-foreground">
            The file URL and existing links stay the same.
          </p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" className="h-11 rounded-lg" disabled={mutation.isPending} onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" className="h-11 rounded-lg" disabled={mutation.isPending || name.trim() + extension === original}>
            <Check aria-hidden="true" /> {mutation.isPending ? "Saving…" : "Rename"}
          </Button>
        </div>
      </form>
    </RecordPanel>
  );
}

export default function UploadEdit() {
  return (
    <FileRecord action="edit">
      {(file) => <RenameForm key={JSON.stringify([file.id, file.file_name])} file={file} />}
    </FileRecord>
  );
}
