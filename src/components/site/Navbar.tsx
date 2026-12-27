"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getNavigationSettings, getSiteSettings } from "@/lib/settings";
import { driveToImageUrl } from "@/lib/images";
import { isExternal, NavItem, placementOf } from "@/lib/navigation";
import { useCart } from "@/context/CartContext";

export default function Navbar({ initialItems = [], initialSite = null }: { initialItems?: NavItem[]; initialSite?: any }) {
  const pathname = usePathname() || "/";
  const { count } = useCart();
  const [items, setItems] = useState<NavItem[]>(initialItems);
  const [site, setSite] = useState<any>(initialSite);
  // Decided in the browser: the server can render "/" under another path name.
  const [onHome, setOnHome] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([getNavigationSettings(), getSiteSettings()])
      .then(([nav, siteData]) => {
        if (!alive) return;
        setItems((nav?.items as NavItem[]) || []);
        setSite(siteData);
      })
      .catch(err => console.error(err));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the real browser path after hydration
    setOnHome(window.location.pathname === "/");
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const mainItems = items.filter(i => placementOf(i) === "main");
  const menuItems = items.filter(i => placementOf(i) === "menu");
  const overHero = onHome && !scrolled && !open;
  const isActive = (href: string) => !isExternal(href) && href !== "/" && pathname.startsWith(href);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        overHero ? "bg-transparent text-white border-b border-transparent" : "wall-glass text-ink border-b border-rule"
      }`}
    >
      <LogoFilters />
      <div className="h-[88px] px-5 md:px-14 flex items-center gap-3 md:gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0" aria-label={site?.companyName || "The Shady Company"}>
          {site?.logoUrl ? (
            <img
              src={driveToImageUrl(site.logoUrl)}
              alt=""
              className="h-12 md:h-16 w-auto object-contain"
              style={{ filter: `url(#${overHero ? "logo-light" : "logo-dark"})` }}
            />
          ) : (
            <span className="display-font text-2xl tracking-[0.16em] uppercase">The Shady Co.</span>
          )}
        </Link>

        <nav aria-label="Main" className="ml-auto flex items-center gap-3 sm:gap-5 md:gap-9 text-[11px] sm:text-[12px] md:text-[13px] tracking-[0.14em] sm:tracking-[0.2em] uppercase">
          {mainItems.map(item => (
            <NavLink
              key={item.href + item.label}
              item={item}
              className={`py-3 border-b ${isActive(item.href) ? "border-current" : "border-transparent"} hover:opacity-70`}
            />
          ))}

          <Link
            href="/cart"
            aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
            className="relative w-11 h-11 -mx-1 flex items-center justify-center hover:opacity-70"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            {count > 0 && (
              <span aria-hidden="true" className={`absolute top-1 right-0 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] leading-[18px] text-center tracking-normal ${overHero ? "bg-white text-ink" : "bg-ink text-paper"}`}>
                {count}
              </span>
            )}
          </Link>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="More"
              aria-expanded={open}
              aria-haspopup="true"
              onClick={() => setOpen(o => !o)}
              className="w-11 h-11 -mr-3 flex items-center justify-center hover:opacity-70"
            >
              <svg width="24" height="6" viewBox="0 0 24 6" aria-hidden="true">
                <circle cx="3" cy="3" r="2.2" fill="currentColor" />
                <circle cx="12" cy="3" r="2.2" fill="currentColor" />
                <circle cx="21" cy="3" r="2.2" fill="currentColor" />
              </svg>
            </button>

            {open && (
              <div onClick={e => (e.target as HTMLElement).closest("a") && setOpen(false)} className="absolute right-0 top-[60px] w-64 py-2 wall-glass text-ink border border-rule shadow-[0_12px_32px_rgba(30,27,22,0.12)] normal-case tracking-normal text-[15px] flex flex-col">
                {menuItems.map(item => (
                  <NavLink
                    key={item.href + item.label}
                    item={item}
                    className="px-6 py-3.5 flex justify-between hover:bg-white/25"
                    extra={item.href === "/cart" ? String(count) : isExternal(item.href) ? "↗" : undefined}
                  />
                ))}
                {menuItems.length === 0 && (
                  <Link href="/cart" className="px-6 py-3.5 flex justify-between hover:bg-white/25">
                    Cart <span className="text-muted">{count}</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ item, className, extra }: { item: NavItem; className: string; extra?: string }) {
  const content = (
    <>
      {item.label}
      {extra !== undefined && <span className="text-muted">{extra}</span>}
    </>
  );
  if (isExternal(item.href)) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className}>
      {content}
    </Link>
  );
}

/**
 * Logo colour filters. The logo may be dark lettering on a black box (a JPEG): brightness becomes
 * opacity, so the box disappears, and the lettering is redrawn in one colour, white over the
 * slideshow and ink on the wall. Already-transparent logos keep their transparency.
 */
function LogoFilters() {
  const filter = (id: string, [r, g, b]: number[]) => (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix
        type="matrix"
        values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  2.2 2.2 2.2 0 -0.12`}
        result="shape"
      />
      <feComposite in="shape" in2="SourceAlpha" operator="in" />
    </filter>
  );
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      {filter("logo-light", [1, 1, 1])}
      {filter("logo-dark", [0.118, 0.106, 0.086])}
    </svg>
  );
}
