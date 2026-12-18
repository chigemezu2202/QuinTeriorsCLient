"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { RecordPanel, RecordTime } from "@/components/refine-ui/layout/workspace-record";
import { Button } from "@/components/ui/button";
import { imageSource } from "@/lib/image-source";
import { FileRecord } from "../../_components/file-record";
import { type MediaFile, fileType, uploader } from "../../_components/media";
import { CopyUrl } from "../../_components/media-actions";

function Information({ file }: { file: MediaFile }) {
  const url = imageSource(file.file_url);
  return (
    <RecordPanel title="File information" icon={FileText}>
      <h3 className="font-serif text-2xl leading-tight wrap-anywhere">{file.file_name || "Untitled file"}</h3>
      <dl className="grid min-w-0 gap-4 text-sm">
        <div>
          <dt className="mb-1 text-xs text-muted-foreground">File type</dt>
          <dd className="font-semibold wrap-anywhere text-primary">{fileType(file.file_type)}</dd>
        </div>
        <div>
          <dt className="mb-1 text-xs text-muted-foreground">Uploaded by</dt>
          <dd className="wrap-anywhere">{uploader(file)}</dd>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-4">
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Uploaded at</dt>
            <dd><RecordTime value={file.created_at} /></dd>
          </div>
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Updated at</dt>
            <dd><RecordTime value={file.updated_at} /></dd>
          </div>
        </div>
        <div className="border-t pt-4">
          <dt className="mb-1 text-xs text-muted-foreground">File URL</dt>
          <dd className="select-all text-[13px] wrap-anywhere">{url || "Unavailable"}</dd>
        </div>
      </dl>
      {url && (
        <div className="flex flex-wrap gap-2">
          <CopyUrl file={file} />
          <Button asChild variant="outline" className="h-11 rounded-lg">
            <a href={url} target="_blank" rel="noreferrer"><ArrowUpRight aria-hidden="true" /> Open original</a>
          </Button>
        </div>
      )}
    </RecordPanel>
  );
}

export default function UploadShow() {
  return <FileRecord action="show">{(file) => <Information file={file} />}</FileRecord>;
}
