import Header from "@/components/header";
import { getServerSession } from "@/lib/server-session";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function MainLayout({ children }: Readonly<{ children: ReactNode }>) {
  if (!(await getServerSession())) {
    redirect("/login");
  }

  return (
    <div>
      <Header />
      <main className="mx-auto min-h-[calc(100dvh-4rem)] w-full max-w-[76rem] px-5 sm:px-8">
        {children}
      </main>
    </div>
  );
}
