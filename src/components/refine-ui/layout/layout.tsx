"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { PropsWithChildren } from "react";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function Layout({ children }: PropsWithChildren) {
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
