"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import type { NavItem } from "@/lib/navigation";

/**
 * Public header and footer around every page except /admin, which has its own layout.
 * The header is fixed and 88px tall; a full-screen slideshow pulls itself up beneath it.
 */
export default function SiteChrome({
  children,
  navItems,
  site,
  footer
}: {
  children: React.ReactNode;
  navItems: NavItem[];
  site: any;
  footer: any;
}) {
  const pathname = usePathname() || "/";

  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar initialItems={navItems} initialSite={site} />
      <main className="flex-1 pt-[88px]">{children}</main>
      <Footer initialItems={navItems} initialSite={site} initialFooter={footer} />
    </>
  );
}
