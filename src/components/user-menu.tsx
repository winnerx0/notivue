'use client'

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
import { LogOut, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { theme, setTheme } = useTheme();

  console.log(theme)
  if (isPending) {
    return <Skeleton className="size-8" />;
  }

  if (!session) {
    return (
      <Button variant="outline" asChild>
        <Link href="/login">Sign In</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Image
          className="rounded-full size-8"
          src={session.user.image ?? ""}
          alt={session.user.name}
          width={100}
          height={100}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-card w-60 relative mr-2">
        <div className="flex items-center gap-2">
          <Image
            className="rounded-full size-8"
            src={session.user.image ?? ""}
            alt={session.user.name}
            width={100}
            height={100}
          />
          <div className="flex flex-col text-sm">
            <p className="font-semibold">{session.user.name}</p>
            <p className="font-extralight">{session.user.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? (
            <>
              <Moon /> <p>Dark</p>
            </>
          ) : (
            <>
              <Sun /> <p>Light</p>
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <Settings />
          Account Settings
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  router.push("/login");
                },
              },
            });
          }}
        >
          <LogOut />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
