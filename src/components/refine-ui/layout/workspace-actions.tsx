import { Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

const actionClass = "h-10 gap-1.5 px-2 text-[13px] @min-[40rem]/main:size-9 @min-[40rem]/main:p-0";

type WorkspaceActionsProps = {
  resource: string;
  id: string | number;
  label: string;
  name: string;
  deleteDescription: string;
  canEdit?: boolean;
  canDelete?: boolean;
  deleting: boolean;
  onDelete: () => void;
};

export function WorkspaceActions({
  resource, id, label, name, deleteDescription, deleting, onDelete, canEdit = true, canDelete = true,
}: WorkspaceActionsProps) {
  return (
    <div className={`col-span-2 mt-1 flex items-center justify-between border-t pt-1.5 @min-[40rem]/main:col-span-1 @min-[40rem]/main:mt-0 @min-[40rem]/main:border-0 @min-[40rem]/main:pt-0 ${!canEdit && !canDelete ? "@min-[40rem]/main:justify-center" : !canDelete ? "@min-[40rem]/main:justify-start" : ""}`}>
      <Button asChild variant="ghost" className={actionClass}>
        <Link href={`/${resource}/show/${id}`} aria-label={`View ${name}`} title={`View ${label}`}>
          <Eye aria-hidden="true" /><span className="@min-[40rem]/main:hidden">View</span>
        </Link>
      </Button>
      {canEdit && (
        <Button asChild variant="ghost" className={actionClass}>
          <Link href={`/${resource}/edit/${id}`} aria-label={`Edit ${name}`} title={`Edit ${label}`}>
            <Pencil aria-hidden="true" /><span className="@min-[40rem]/main:hidden">Edit</span>
          </Link>
        </Button>
      )}
      {canDelete && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              className={`${actionClass} text-destructive hover:bg-destructive/10 hover:text-destructive`}
              aria-label={`Delete ${name}`}
              title={`Delete ${label}`}
              disabled={deleting}
            >
              <Trash2 aria-hidden="true" /><span className="@min-[40rem]/main:hidden">Delete</span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="max-h-[30vh] overflow-y-auto wrap-anywhere">Delete {name}?</AlertDialogTitle>
              <AlertDialogDescription>{deleteDescription}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={deleting} onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete {label}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
