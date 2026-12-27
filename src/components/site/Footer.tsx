"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getFooterSettings, getNavigationSettings, getSiteSettings } from "@/lib/settings";
import { driveToImageUrl } from "@/lib/images";
import { cleanEmail, isExternal, NavItem, placementOf } from "@/lib/navigation";

export default function Footer({ initialSite = null, initialFooter = null, initialItems = [] }: { initialSite?: any; initialFooter?: any; initialItems?: NavItem[] }) {
  const [site, setSite] = useState<any>(initialSite);
  const [footer, setFooter] = useState<any>(initialFooter);
  const [items, setItems] = useState<NavItem[]>(initialItems.filter(i => placementOf(i) !== "hidden" && !isExternal(i.href)));

  useEffect(() => {
    let alive = true;
    Promise.all([getSiteSettings(), getFooterSettings(), getNavigationSettings()])
      .then(([s, f, n]) => {
        if (!alive) return;
        setSite(s);
        setFooter(f);
        setItems(((n?.items as NavItem[]) || []).filter(i => placementOf(i) !== "hidden" && !isExternal(i.href)));
      })
      .catch(err => console.error(err));
    return () => {
      alive = false;
    };
  }, []);

  const email = cleanEmail(site?.email);
  const social = [
    site?.instagram && { label: "Instagram", href: site.instagram },
    site?.whatsapp && { label: "WhatsApp", href: site.whatsapp },
    email && { label: email, href: `mailto:${email}` }
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="bg-ink text-[#E9E3D7] px-6 md:px-14 pt-18 pb-10">
      <div className="max-w-[1200px] mx-auto flex flex-wrap gap-12 justify-between">
        <div className="flex flex-col gap-3 max-w-sm">
          {site?.logoUrl ? (
            // white lettering; the filter is defined once in the header (Navbar's LogoFilters)
            <img
              src={driveToImageUrl(site.logoUrl)}
              alt={site?.companyName || "The Shady Company"}
              className="h-16 md:h-20 w-auto self-start object-contain -ml-0.5"
              style={{ filter: "url(#logo-light)" }}
            />
          ) : (
            <span className="display-font text-[28px] tracking-[0.16em] uppercase">{site?.companyName || "The Shady Company"}</span>
          )}
          {site?.tagline && <span className="text-[15px] leading-relaxed text-[#B9AE9C]">{site.tagline}</span>}
        </div>

        <nav aria-label="Footer" className="flex gap-16 text-[15px] leading-[2.2]">
          <div className="flex flex-col">
            {items.map(i => (
              <Link key={i.href + i.label} href={i.href} className="hover:text-white">
                {i.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col">
            {social.map(s => (
              <a key={s.href} href={s.href} target={s.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="hover:text-white">
                {s.label}
              </a>
            ))}
          </div>
        </nav>
      </div>

      <div className="max-w-[1200px] mx-auto mt-14 pt-6 border-t border-[#3A342C] text-[13px] text-[#B9AE9C] flex flex-wrap gap-x-4">
        <span>{footer?.copyright || "© The Shady Company"}</span>
        {site?.address && <span>· {site.address}</span>}
      </div>
    </footer>
  );
}
