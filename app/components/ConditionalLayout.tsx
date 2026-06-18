"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import SocialBar from "./SocialBar";
import { Suspense } from "react";

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminOrDashboard =
    pathname?.startsWith("/admin") || pathname?.startsWith("/dashboard");

  return (
    <>
      {!isAdminOrDashboard && (
        <Suspense fallback={null}>
          <Header />
        </Suspense>
      )}
      {!isAdminOrDashboard && <SocialBar />}
      <main className="overflow-hidden">{children}</main>
      {!isAdminOrDashboard && <Footer />}
    </>
  );
}
