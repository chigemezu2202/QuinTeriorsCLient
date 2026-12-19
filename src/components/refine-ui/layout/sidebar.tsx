"use client";

import { ThemeToggle } from "@/components/refine-ui/theme/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SheetClose } from "@/components/ui/sheet";
import {
  Sidebar as SidebarPanel,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import {
  useActiveAuthProvider,
  useLink,
  useLogout,
  useMenu,
  useRefineOptions,
  type TreeMenuItem,
} from "@refinedev/core";
import Link from "next/link";
import { ChevronUp, KeyRound, List, LogOut, UserRound, X } from "lucide-react";
import { UserAvatar } from "./user-avatar";

export function Sidebar() {
  const { open, isMobile, setOpenMobile } = useSidebar();
  const { title } = useRefineOptions();
  const { menuItems, selectedKey } = useMenu();
  const Link = useLink();
  const compact = !isMobile && !open;
  const toggleLabel = compact ? "Expand sidebar" : "Collapse sidebar";

  const groups = new Map<string, TreeMenuItem[]>();
  for (const item of menuItems) {
    if (!item.route) continue;
    const group = item.meta?.navGroup ?? "Workspace";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(item);
  }

  return (
    <SidebarPanel collapsible="icon" className="border-none">
      <SidebarHeader
        className={cn(
          "h-16 shrink-0 flex-row items-center border-b border-sidebar-border p-0 md:h-[75px]",
          compact ? "mx-[3px] justify-center" : "mx-3.5 justify-between pl-2.5 pr-1"
        )}
      >
        {!compact && (
          <Link
            to="/dashboard"
            onClick={() => setOpenMobile(false)}
            className="brand-name truncate text-sidebar-primary"
          >
            {title.text}
          </Link>
        )}
        {isMobile ? (
          <SheetClose
            aria-label="Close navigation"
            className="grid size-11 place-items-center rounded-md text-sidebar-primary hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden="true" />
          </SheetClose>
        ) : (
          <SidebarTrigger
            aria-label={toggleLabel}
            aria-expanded={open}
            aria-controls="primary-navigation"
            title={toggleLabel}
            className="size-10 text-sidebar-primary hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring dark:hover:bg-sidebar-accent [&_svg]:size-[18px]"
          />
        )}
      </SidebarHeader>

      <SidebarContent className={cn("gap-0 [scrollbar-width:thin]", compact ? "px-[3px]" : "px-3.5")}>
        <nav id="primary-navigation" aria-label="Main">
          {Array.from(groups, ([group, items]) => (
            <section
              key={group}
              className={cn(
                "border-sidebar-border pb-[13px] [&+section]:border-t",
                compact ? "pt-[13px]" : "pt-[18px]"
              )}
            >
              <h2 className={compact ? "sr-only" : "mb-2.5 px-3 text-[10px] leading-3 font-semibold tracking-[0.16em] text-sidebar-foreground/80 uppercase"}>
                {group}
              </h2>
              <SidebarMenu className="gap-0">
                {items.map((item) => {
                  const label = item.meta?.navLabel ?? item.label ?? item.name;
                  const selected = item.key === selectedKey;

                  return (
                    <SidebarMenuItem key={item.key ?? item.name}>
                      <SidebarMenuButton
                        asChild
                        isActive={selected}
                        tooltip={compact ? { children: label, sideOffset: 8 } : undefined}
                        className={cn(
                          "h-11 gap-3 px-3 md:h-[39px] [&>svg]:size-[17px] [&>svg]:stroke-[1.8]",
                          "group-data-[collapsible=icon]:h-[39px]! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:justify-center",
                          "focus-visible:ring-inset data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary-foreground"
                        )}
                      >
                        <Link
                          to={item.route!}
                          aria-current={selected ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        >
                          {item.icon ?? <List />}
                          <span className={compact ? "sr-only" : undefined}>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </section>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter
        className={cn(
          "shrink-0 items-center border-t border-sidebar-border px-0 py-3",
          compact ? "mx-[3px] flex-col" : "mx-3.5 flex-row justify-between"
        )}
      >
        <AccountMenu compact={compact} />
        {!isMobile && <ThemeToggle />}
      </SidebarFooter>
    </SidebarPanel>
  );
}

function AccountMenu({ compact }: { compact: boolean }) {
  const { setOpenMobile } = useSidebar();
  const authProvider = useActiveAuthProvider();
  const { mutate: logout, isPending } = useLogout();

  if (!authProvider?.getIdentity) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        title={compact ? "Account menu" : undefined}
        className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg p-0.5 text-sm hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
      >
        <span className="text-foreground"><UserAvatar /></span>
        {!compact && (
          <>
            Account
            <ChevronUp className="mr-1 size-4" aria-hidden="true" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={compact ? "right" : "top"} align={compact ? "end" : "start"} className="w-52">
        <DropdownMenuItem asChild className="min-h-11">
          <Link href="/profile" onClick={() => setOpenMobile(false)}>
            <UserRound aria-hidden="true" /> My profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11">
          <Link href="/profile/change-password" onClick={() => setOpenMobile(false)}>
            <KeyRound aria-hidden="true" /> Change password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={isPending} onSelect={() => logout()} className="min-h-11 text-destructive focus:text-destructive">
          <LogOut className="text-destructive" />
          {isPending ? "Logging out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
