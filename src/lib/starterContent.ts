// Plans the one-time content change for the redesign. Pure: the admin Tools page writes the result.
import type { NavItem } from "./navigation";

interface Input {
  products: { id: string; name?: string; collection?: string }[];
  collections: { id: string; slug?: string; name?: string }[];
  navItems: NavItem[];
  homeBlocks: any[];
  instagram?: string;
  images: { first: string; second: string };
  year: number;
}

export interface StarterPlan {
  backup: { blocks: any[]; navItems: NavItem[]; productCollections: Record<string, string> };
  navItems: NavItem[];
  homeBlocks: any[];
  productUpdates: { id: string; releaseMonth: string; collection: string }[];
  causeUpdates: { id: string; ngoName: string; startMonth: string; endMonth: string }[];
}

const pad = (n: number) => String(n).padStart(2, "0");

export function planStarterContent({ products, collections, navItems, homeBlocks: currentBlocks, instagram, images, year }: Input): StarterPlan {
  // Four causes: Q4, Q3, Q2, Q1 of `year`, from the first four collections by name.
  const causeUpdates = [...collections]
    .sort((a, b) => String(a.name ?? a.id).localeCompare(String(b.name ?? b.id)))
    .slice(0, 4)
    .map((c, i) => {
      const startMonth = 10 - i * 3;
      return { id: c.id, ngoName: "[NGO name]", startMonth: `${year}-${pad(startMonth)}`, endMonth: `${year}-${pad(startMonth + 2)}` };
    });
  const slugOf = (id: string) => collections.find(c => c.id === id)?.slug || id;
  const causeFor = (month: string) => causeUpdates.find(c => c.startMonth <= month && month <= c.endMonth);

  // One product per month, newest first in name order, counting back from December.
  const productUpdates = [...products]
    .sort((a, b) => String(a.name ?? a.id).localeCompare(String(b.name ?? b.id)))
    .slice(0, 12)
    .map((p, i) => {
      const releaseMonth = `${year}-${pad(12 - i)}`;
      const cause = causeFor(releaseMonth);
      return { id: p.id, releaseMonth, collection: cause ? slugOf(cause.id) : p.collection || "" };
    });

  const kept: NavItem[] = navItems
    .filter(i => !["/products", "/about", "/causes", "/cart"].includes(i.href))
    .map(i => ({ label: i.label, href: i.href, placement: "hidden" as const }));

  const newNav: NavItem[] = [
    { label: "Causes", href: "/causes", placement: "main" },
    { label: "Products", href: "/products", placement: "main" },
    { label: "About us", href: "/about", placement: "menu" },
    { label: "Cart", href: "/cart", placement: "menu" },
    ...(instagram ? [{ label: "Instagram", href: instagram, placement: "menu" as const }] : []),
    ...kept
  ];

  const homeBlocks = [
    { id: "home-slideshow", type: "carousel", title: "Latest pieces", source: "products", layout: "fullscreen", limit: 5, seconds: 6, autoScroll: true },
    {
      id: "home-wood",
      type: "split",
      eyebrow: "The wood",
      title: "Every piece begins as something left behind.",
      content: "[A few lines on where the reclaimed wood comes from, how it is chosen, and how it is cleaned, cut and finished by hand.]",
      image: images.first,
      video: "",
      linkText: "More about us →",
      linkHref: "/about",
      imageLeft: true
    },
    {
      id: "home-work",
      type: "split",
      eyebrow: "The work",
      title: "One cause a quarter. One new piece a month.",
      content: "Every three months we partner with an NGO and make a small collection for their cause, releasing one handcrafted piece each month. [Add a line on what buyers support.]",
      image: images.second,
      video: "",
      linkText: "See the products →",
      linkHref: "/products",
      imageLeft: false
    },
    { id: "home-cause", type: "causeFeature", eyebrow: "This quarter's cause", linkText: "More about this cause →" }
  ];

  return {
    backup: {
      blocks: currentBlocks,
      navItems,
      productCollections: Object.fromEntries(products.map(p => [p.id, p.collection || ""]))
    },
    navItems: newNav,
    homeBlocks,
    productUpdates,
    causeUpdates
  };
}
