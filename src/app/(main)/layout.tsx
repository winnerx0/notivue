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
      <div className="mx-auto w-full max-w-screen-xl h-[calc(100dvh-64px)]">
        {children}
      </div>
    </div>
  );
}
