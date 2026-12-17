"use client";

import { ThemeToggle } from "@/components/refine-ui/theme/theme-toggle";
import { SheetTrigger } from "@/components/ui/sheet";
import { useRefineOptions } from "@refinedev/core";
import { Menu } from "lucide-react";
import Link from "next/link";

export function Header() {
  const { title } = useRefineOptions();

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border bg-sidebar px-3 text-sidebar-primary md:hidden">
      <SheetTrigger
        aria-label="Open navigation"
        className="grid size-11 place-items-center rounded-md hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <Link href="/dashboard" className="brand-name truncate">
        {title.text}
      </Link>
      <ThemeToggle className="size-11" />
    </header>
  );
}
