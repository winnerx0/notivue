"use client";
import Link from "next/link";
import { Mic } from "lucide-react";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header() {
  const links = [
    { to: "/", label: "Home" },
    { to: "/features", label: "Features" },
    { to: "/pricing", label: "Pricing" },
    { to: "/dashboard", label: "Dashboard" },
  ];

  return (
    <div className="border-b bg-background/50 backdrop-blur-sm dark:bg-background/50 dark:border-border sticky top-0 w-full z-[9999] h-16">
      <div className="flex flex-row items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Mic className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-foreground">
              Notivue
            </h1>
            <p className="text-xs text-muted-foreground -mt-1">
              AI Meeting Summarizer
            </p>
          </div>
        </Link>
        {/* <nav className="hidden md:flex gap-8 text-sm font-medium">
          {links.map(({ to, label }) => {
            return (
              <Link
                key={to}
                href={to}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {label}
              </Link>
            );
          })}
          
        </nav> */}
        <div className="flex items-center gap-3">
          
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
    </div>
  );
}
