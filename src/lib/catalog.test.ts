import { describe, expect, it } from "vitest";
import {
  causePeriod,
  currentCause,
  catalogueProducts,
  sideQuestProducts,
  quarterLabel,
  effectivePrice,
  formatMonth,
  formatMonthShort,
  groupProductsByMonth,
  isMonth,
  latestProducts,
  partnerCauses,
  productsForCause,
  sortProducts
} from "./catalog";

const p = (name: string, releaseMonth?: string, extra: object = {}) => ({ id: name, slug: name, name, releaseMonth, ...extra });

describe("months", () => {
  it("validates YYYY-MM", () => {
    expect(isMonth("2026-12")).toBe(true);
    expect(isMonth("2026-13")).toBe(false);
    expect(isMonth("Dec 2026")).toBe(false);
    expect(isMonth(undefined)).toBe(false);
  });
  it("formats", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonthShort("2026-03")).toBe("Mar 2026");
    expect(formatMonth("bad")).toBe("");
  });
});

describe("products", () => {
  const list = [p("b", "2026-10"), p("undated"), p("a", "2026-12"), p("c", "2026-11")];
  it("sorts newest first with undated last", () => {
    expect(sortProducts(list).map(x => x.name)).toEqual(["a", "c", "b", "undated"]);
  });
  it("groups by month and puts undated in a null group", () => {
    const g = groupProductsByMonth(list);
    expect(g.map(x => x.month)).toEqual(["2026-12", "2026-11", "2026-10", null]);
    expect(g[3].products[0].name).toBe("undated");
  });
  it("latestProducts skips inactive and limits", () => {
    const l = latestProducts([...list, p("off", "2027-01", { active: false })], 2);
    expect(l.map(x => x.name)).toEqual(["a", "c"]);
  });
  it("productsForCause filters by collection slug, newest first", () => {
    const ps = [p("x", "2026-10", { collection: "q4" }), p("y", "2026-11", { collection: "q4" }), p("z", "2026-11", { collection: "q3" })];
    expect(productsForCause(ps, "q4").map(x => x.name)).toEqual(["y", "x"]);
  });
  it("effectivePrice prefers a positive sale price", () => {
    expect(effectivePrice({ price: 100, salePrice: 80 })).toBe(80);
    expect(effectivePrice({ price: 100, salePrice: 0 })).toBe(100);
    expect(effectivePrice({})).toBe(0);
  });
});

describe("causes", () => {
  const cs = [
    { slug: "q3", startMonth: "2026-07", endMonth: "2026-09" },
    { slug: "plain" },
    { slug: "q4", startMonth: "2026-10", endMonth: "2026-12" }
  ];
  it("partnerCauses keeps those with startMonth, newest first", () => {
    expect(partnerCauses(cs).map(c => c.slug)).toEqual(["q4", "q3"]);
  });
  it("currentCause picks the covering period, else the newest", () => {
    expect(currentCause(cs, "2026-08")?.slug).toBe("q3");
    expect(currentCause(cs, "2027-05")?.slug).toBe("q4");
    expect(currentCause([{ slug: "plain" }], "2026-08")).toBeNull();
  });
  it("causePeriod labels the range", () => {
    expect(causePeriod({ startMonth: "2026-10", endMonth: "2026-12" })).toBe("Oct – Dec 2026");
    expect(causePeriod({ startMonth: "2026-11", endMonth: "2027-01" })).toBe("Nov 2026 – Jan 2027");
    expect(causePeriod({ startMonth: "2026-10" })).toBe("From Oct 2026");
    expect(causePeriod({})).toBe("");
  });
});

describe("quarterLabel", () => {
  it("names the quarter of a month", () => {
    expect(quarterLabel("2026-10")).toBe("Q4 2026");
    expect(quarterLabel("2026-01")).toBe("Q1 2026");
    expect(quarterLabel("nope")).toBe("");
  });
});

describe("side quests", () => {
  const list = [
    { id: "a", name: "a", releaseMonth: "2026-12" },
    { id: "knife", name: "knife", sideQuest: true, releaseMonth: "2027-01" },
    { id: "b", name: "b", releaseMonth: "2026-11" }
  ];
  it("stay out of the monthly slideshow and catalogue", () => {
    expect(latestProducts(list, 5).map(p => p.id)).toEqual(["a", "b"]);
    expect(catalogueProducts(list).map(p => p.id)).toEqual(["a", "b"]);
  });
  it("are listed on their own", () => {
    expect(sideQuestProducts([...list, { id: "off", name: "off", sideQuest: true, active: false }]).map(p => p.id)).toEqual(["knife"]);
  });
});
