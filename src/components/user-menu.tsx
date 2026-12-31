"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { LogOut, Settings } from "lucide-react";

export default function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <Skeleton className="size-9 rounded-full" />;

  if (!session) {
    return (
      <Button variant="outline" asChild>
        <Link href="/login">Sign in</Link>
      </Button>
    );
  }

  const { user } = session;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon" variant="outline" className="size-9 rounded-full bg-primary/10 p-0 text-primary" aria-label="Account menu">
          {user.image ? (
            <Image src={user.image} alt="" width={34} height={34} className="size-[34px] rounded-full object-cover" />
          ) : (
            <span aria-hidden="true" className="text-sm font-semibold">{user.name.trim().charAt(0).toUpperCase() || "U"}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-60">
        <DropdownMenuLabel className="min-w-0 px-2 py-2">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings"><Settings aria-hidden="true" /> Account settings</Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            void authClient.signOut({
              fetchOptions: { onSuccess: () => router.push("/login") },
            });
          }}
        >
          <LogOut aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
