import Header from "@/components/header";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header publicView showAccount={false} />
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center px-5 py-10 sm:py-16">
        {children}
      </main>
    </>
  );
}
