import { ShieldCheck, UserRound } from "lucide-react";

import { ClientAvatar } from "@/components/refine-ui/layout/workspace-indicators";
import { cn } from "@/lib/utils";
import { roleLabel, type Role } from "./admin-data";

export function AdminIdentity({ email, self, pending }: { email: string; self: boolean; pending?: boolean }) {
  const initials = email.split("@")[0].replace(/[._+-]+/g, " ").trim() || email;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <ClientAvatar name={initials} className="size-9 bg-secondary" />
      <div className="min-w-0">
        <span className="block text-sm font-medium wrap-anywhere text-card-foreground group-hover:underline">{email}</span>
        {pending && <span className="mt-0.5 block text-xs font-medium text-primary">Awaiting verification</span>}
        {self && <span className="mt-0.5 block text-xs text-muted-foreground">Your account</span>}
      </div>
    </div>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const manager = role === "super_admin";
  const Icon = manager ? ShieldCheck : UserRound;
  return (
    <span className={cn(
      "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
      manager ? "bg-secondary text-primary" : "bg-muted text-muted-foreground",
    )}>
      <Icon aria-hidden="true" className="size-3.5" />
      {roleLabel(role)}
    </span>
  );
}
