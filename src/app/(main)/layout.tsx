import WorkspaceShell from "@/components/workspace-shell";
import { getServerSession } from "@/lib/server-session";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function MainLayout({ children }: { children: ReactNode }) {
  if (!(await getServerSession())) redirect("/login");
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
