import Header from "@/components/header";
import React from "react";

const MainLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div>
      <Header />
      <div className="mx-auto w-full max-w-screen-xl h-[calc(100dvh-64px)]">
        {children}
      </div>
    </div>
  );
};

export default MainLayout;
