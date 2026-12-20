import { describe, expect, it } from "vitest";
import { planStarterContent } from "./starterContent";

const products = ["Solstice", "Atlas", "Cascade", "Aurora"].map(n => ({ id: n.toLowerCase(), name: n, collection: "pendant-lighting" }));
const collections = ["wall", "architectural", "floor", "hospitality", "outdoor"].map(s => ({ id: s, slug: s, name: s }));
const nav = [
  { label: "Collections", href: "/collections" },
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" }
];
const home = [{ id: "a", type: "hero" }];
const images = { first: "img-1", second: "img-2" };

describe("planStarterContent", () => {
  const plan = planStarterContent({ products, collections, navItems: nav, homeBlocks: home, instagram: "https://instagram.com/x", images, year: 2026 });

  it("gives products one month each, newest first in name order, ending in December", () => {
    expect(plan.productUpdates.map(u => [u.id, u.releaseMonth])).toEqual([
      ["atlas", "2026-12"],
      ["aurora", "2026-11"],
      ["cascade", "2026-10"],
      ["solstice", "2026-09"]
    ]);
  });

  it("makes the first four collections (by name) quarterly causes, newest first", () => {
    expect(plan.causeUpdates.map(c => [c.id, c.startMonth, c.endMonth])).toEqual([
      ["architectural", "2026-10", "2026-12"],
      ["floor", "2026-07", "2026-09"],
      ["hospitality", "2026-04", "2026-06"],
      ["outdoor", "2026-01", "2026-03"]
    ]);
  });

  it("links each product to the cause covering its month", () => {
    const byId = Object.fromEntries(plan.productUpdates.map(u => [u.id, u.collection]));
    expect(byId.atlas).toBe("architectural");
    expect(byId.solstice).toBe("floor");
  });

  it("builds the header and ⋯ menu, keeping old links hidden", () => {
    expect(plan.navItems.filter(i => i.placement === "main").map(i => i.label)).toEqual(["Causes", "Products"]);
    expect(plan.navItems.filter(i => i.placement === "menu").map(i => i.label)).toEqual(["About us", "Cart", "Instagram"]);
    expect(plan.navItems.filter(i => i.placement === "hidden").map(i => i.href)).toEqual(["/collections", "/contact"]);
  });

  it("lays out the home page and backs up what was there", () => {
    expect(plan.homeBlocks.map(b => b.type)).toEqual(["carousel", "split", "split", "causeFeature"]);
    expect(plan.homeBlocks[0]).toMatchObject({ layout: "fullscreen", source: "products", limit: 5 });
    expect(plan.homeBlocks[1]).toMatchObject({ image: "img-1", linkHref: "/about" });
    expect(plan.backup.blocks).toEqual(home);
    expect(plan.backup.productCollections).toEqual({ solstice: "pendant-lighting", atlas: "pendant-lighting", cascade: "pendant-lighting", aurora: "pendant-lighting" });
  });
});
