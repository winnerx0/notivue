import Link from "next/link";
import { AudioLines } from "lucide-react";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header({ publicView = false, showAccount = true }: { publicView?: boolean; showAccount?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[76rem] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href={publicView ? "/" : "/dashboard"} className="flex items-center gap-2.5 rounded-lg font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <AudioLines aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl">Notivue<span className="text-primary">.</span></span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          {publicView ? (
            <Link href="/#how-it-works" className="hidden rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block">
              How it works
            </Link>
          ) : (
            <Link href="/dashboard" className="hidden rounded-md text-sm font-medium min-[360px]:inline-block text-muted-foreground transition-colors hover:text-foreground">
              Meetings
            </Link>
          )}
          <ModeToggle />
          {showAccount && <UserMenu />}
        </div>
      </div>
    </header>
  );
}
