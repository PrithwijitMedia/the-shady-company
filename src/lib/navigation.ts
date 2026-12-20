export type NavPlacement = "main" | "menu" | "hidden";

export interface NavItem {
  label: string;
  href: string;
  placement?: NavPlacement;
}

export function placementOf(item: NavItem): NavPlacement {
  return item.placement === "menu" || item.placement === "hidden" ? item.placement : "main";
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** Turns "[a@b.com](mailto:a@b.com)" or "mailto:a@b.com" into "a@b.com". */
export function cleanEmail(value?: string): string {
  if (!value) return "";
  const m = value.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/);
  return m ? m[0] : "";
}
