import { describe, expect, it } from "vitest";
import {
  addMonths,
  causeForMonth,
  emptyCauseForm,
  emptyProductForm,
  productDocFromForm,
  productFormFromDoc,
  slugify,
  validateCause,
  validateProduct
} from "./contentForms";

describe("slugify", () => {
  it("makes URL-safe names", () => {
    expect(slugify("  Teak Lamp – No. 4! ")).toBe("teak-lamp-no-4");
    expect(slugify("Ōak & Pine")).toBe("oak-pine");
  });
});

describe("months", () => {
  it("adds months across years", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-10", 2)).toBe("2026-12");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
});

const causes = [
  { id: "q4", slug: "q4", startMonth: "2026-10", endMonth: "2026-12" },
  { id: "q3", slug: "q3", startMonth: "2026-07", endMonth: "2026-09" }
];

describe("new forms", () => {
  it("a new product takes the month after the latest one, and that month's cause", () => {
    const f = emptyProductForm([{ releaseMonth: "2026-11" }, { releaseMonth: "2026-12" }], [{ ...causes[0], endMonth: "2027-02", startMonth: "2026-12" }]);
    expect(f.releaseMonth).toBe("2027-01");
    expect(f.collection).toBe("q4");
  });
  it("a new cause starts after the latest cause ends and runs three months", () => {
    const f = emptyCauseForm(causes);
    expect([f.startMonth, f.endMonth]).toEqual(["2027-01", "2027-03"]);
  });
  it("causeForMonth finds the covering cause or nothing", () => {
    expect(causeForMonth(causes, "2026-08")).toBe("q3");
    expect(causeForMonth(causes, "2027-05")).toBe("");
  });
});

describe("product form <-> document", () => {
  it("round-trips specs and images as lines", () => {
    const doc = { name: "Lamp", slug: "lamp", releaseMonth: "2026-12", collection: "q4", price: 100, salePrice: 0, description: "d", specifications: ["Wood: Teak", "Bulb: E27"], images: ["a", "b"], active: true, featured: false, sideQuest: false };
    const form = productFormFromDoc(doc);
    expect(form.specsText).toBe("Wood: Teak\nBulb: E27");
    expect(form.images).toEqual(["a", "b"]);
    expect(productDocFromForm(form)).toEqual(doc);
  });
  it("cleans numbers, blank lines and blank images", () => {
    const d = productDocFromForm({ ...emptyProductForm([], []), name: "X", slug: "x", releaseMonth: "2026-01", price: "1,500" as any, salePrice: "" as any, specsText: "a\n\n b \n", images: ["", " u ", ""] });
    expect(d.price).toBe(1500);
    expect(d.salePrice).toBe(0);
    expect(d.specifications).toEqual(["a", "b"]);
    expect(d.images).toEqual(["u"]);
  });
});

describe("validation", () => {
  it("needs a name, a slug and a month on products", () => {
    expect(validateProduct({ ...emptyProductForm([], []), name: "", slug: "", releaseMonth: "" })).toEqual([
      "Add a name.",
      "Add a web address name (slug).",
      "Pick a release month."
    ]);
    expect(validateProduct({ ...emptyProductForm([], []), name: "A", slug: "a b", releaseMonth: "2026-01" })).toEqual([
      "The web address name can only use small letters, numbers and dashes."
    ]);
  });
  it("needs a name, slug and months in order on causes", () => {
    expect(validateCause({ ...emptyCauseForm([]), name: "C", slug: "c", startMonth: "2026-05", endMonth: "2026-03" })).toEqual([
      "The end month must be on or after the start month."
    ]);
  });
});

describe("side quest products", () => {
  it("don't need a release month and keep their flag", () => {
    const f = { ...emptyProductForm([], []), name: "Knife", slug: "knife", releaseMonth: "", sideQuest: true };
    expect(validateProduct(f)).toEqual([]);
    expect(productDocFromForm(f).sideQuest).toBe(true);
    expect(productFormFromDoc({ name: "K", sideQuest: true }).sideQuest).toBe(true);
  });
});
