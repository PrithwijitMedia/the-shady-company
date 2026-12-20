import { describe, expect, it } from "vitest";
import { addItem, cartCount, cartSubtotal, parseCart, removeItem, setQty } from "./cart";

const lamp = { slug: "lamp", name: "Lamp", price: 1000, image: "" };

describe("cart", () => {
  it("adds and merges by slug", () => {
    const c = addItem(addItem([], lamp), lamp);
    expect(c).toHaveLength(1);
    expect(c[0].qty).toBe(2);
  });
  it("setQty to 0 removes; removeItem removes", () => {
    const c = addItem([], lamp);
    expect(setQty(c, "lamp", 3)[0].qty).toBe(3);
    expect(setQty(c, "lamp", 0)).toEqual([]);
    expect(removeItem(c, "lamp")).toEqual([]);
  });
  it("counts and totals", () => {
    const c = addItem(addItem(addItem([], lamp), lamp), { ...lamp, slug: "b", price: 250 });
    expect(cartCount(c)).toBe(3);
    expect(cartSubtotal(c)).toBe(2250);
  });
  it("parseCart survives bad input", () => {
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('[{"slug":"a","name":"A","price":5,"qty":2},{"bad":1}]')).toEqual([
      { slug: "a", name: "A", price: 5, image: "", qty: 2 }
    ]);
  });
});
