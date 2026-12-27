"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import type { NavItem } from "@/lib/navigation";

/**
 * Public header and footer around every page except /admin, which has its own layout.
 * Pages sit on the textured wall, with fern shadows at the bottom of the page above the footer.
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
      <div className="relative isolate flex-1 flex flex-col pb-40">
        <main className="flex-1 pt-[88px]">{children}</main>
        <div aria-hidden="true" className="fern-shadow" />
      </div>
      <Footer initialItems={navItems} initialSite={site} initialFooter={footer} />
    </>
  );
}
