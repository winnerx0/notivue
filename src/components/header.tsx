import Link from "next/link";
import BrandLink from "./brand-link";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header({ showAccount = true }: { showAccount?: boolean }) {
  return (
    <header className="relative z-20 border-b">
      <nav aria-label="Main navigation" className="page-rail flex min-h-17 items-center justify-between gap-3">
        <BrandLink />
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/#how-it-works" className="hidden rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground sm:block">
            How it works
          </Link>
          <ModeToggle />
          {showAccount && <UserMenu />}
        </div>
      </nav>
    </header>
  );
}
