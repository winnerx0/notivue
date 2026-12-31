"use client";

import { ArrowUpRight, CalendarDays, Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import BrandLink from "./brand-link";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

const navigation = [
  { href: "/dashboard", label: "Meetings", icon: CalendarDays },
  { href: "/settings", label: "Account settings", icon: Settings2 },
];

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13.75rem_minmax(0,1fr)]">
      <aside className="flex flex-col border-b bg-card px-4 sm:px-6 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:px-4">
        <div className="flex min-h-16 items-center justify-between gap-3 lg:min-h-18 lg:px-2">
          <BrandLink href="/dashboard" />
          <div className="flex items-center gap-2 lg:hidden">
            <ModeToggle />
            <UserMenu />
          </div>
        </div>
        <nav aria-label="Workspace navigation" className="mb-3 flex flex-wrap gap-1 lg:mt-8 lg:flex-col">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = path === href || (href === "/dashboard" && path.startsWith("/meetings/"));

            return (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className={`flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium transition-colors ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className="mt-auto mb-5 hidden items-center justify-between gap-2 rounded-md border-t px-3 py-3 text-sm text-muted-foreground hover:text-foreground lg:flex">
          Notivue home <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </aside>
      <div className="min-w-0">
        <div className="hidden h-16 items-center justify-end gap-3 border-b px-8 lg:flex">
          <ModeToggle />
          <UserMenu />
        </div>
        <main className="workspace-rail">{children}</main>
      </div>
    </div>
  );
}
