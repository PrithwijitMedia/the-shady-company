"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

/** Public header and footer around every page except /admin, which has its own layout. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  const overHero = pathname === "/";

  return (
    <>
      <Navbar />
      <main className={`flex-1 ${overHero ? "" : "pt-[88px]"}`}>{children}</main>
      <Footer />
    </>
  );
}
