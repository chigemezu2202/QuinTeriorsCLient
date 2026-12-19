"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { PropsWithChildren } from "react";
import { usePathname } from "next/navigation";
import { useLogout } from "@refinedev/core";
import { useCurrentAdmin, adminError } from "@/app/admins/_components/admin-data";
import { VerifyAccount } from "@/app/profile/_components/verify-account";
import { RecordLoadError } from "./workspace-record";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function Layout({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const { result: admin, query } = useCurrentAdmin();
  const { mutate: logout } = useLogout();

  if (query.isError) {
    return (
      <main className="mx-auto grid max-w-xl gap-4 p-5">
        <RecordLoadError message={adminError(query.error)} retry={query.refetch} />
        <button className="text-sm text-primary" onClick={() => logout()}>Sign out</button>
      </main>
    );
  }
  if (!admin) return <p role="status" className="p-6 text-sm text-muted-foreground">Loading your account…</p>;
  if (admin.verification_required) {
    if (pathname === "/profile/change-email") {
      return <main className="@container/main mx-auto w-full max-w-4xl p-3 md:p-6">{children}</main>;
    }
    return <VerifyAccount email={admin.email} restricted />;
  }

  return (
    <SidebarProvider>
      <Sidebar />
      <SidebarInset className="min-w-0">
        <Header />
        <div className="@container/main relative flex w-full min-w-0 flex-1 flex-col p-3 md:p-5 lg:p-[30px]">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
