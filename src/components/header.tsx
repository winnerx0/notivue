"use client";
import Link from "next/link";
import { Mic } from "lucide-react";
import UserMenu from "./user-menu";

export default function Header() {
  const links = [
    { to: "/", label: "Home" },
    { to: "/features", label: "Features" },
    { to: "/pricing", label: "Pricing" },
    { to: "/dashboard", label: "Dashboard" },
  ];

  return (
    <div className="border-b bg-background/50 backdrop-blur-sm dark:bg-background/50 dark:border-border sticky top-0 w-full h-14 flex items-center">
      <div className="flex flex-row items-center justify-between px-6 w-full">
        <Link href="/dashboard" className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Mic className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-primary">
              Notivue
            </h1>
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
          <UserMenu />
        </div>
      </div>
    </div>
  );
}
