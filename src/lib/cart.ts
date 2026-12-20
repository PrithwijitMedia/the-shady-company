// Browser cart, kept in localStorage until payments are added.

export interface CartItem {
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

export type NewCartItem = Omit<CartItem, "qty">;

export const CART_KEY = "shady-cart";

export function addItem(items: CartItem[], item: NewCartItem, qty = 1): CartItem[] {
  const found = items.find(i => i.slug === item.slug);
  if (found) return items.map(i => (i.slug === item.slug ? { ...i, qty: i.qty + qty } : i));
  return [...items, { ...item, qty }];
}

export function setQty(items: CartItem[], slug: string, qty: number): CartItem[] {
  if (qty <= 0) return removeItem(items, slug);
  return items.map(i => (i.slug === slug ? { ...i, qty: Math.floor(qty) } : i));
}

export function removeItem(items: CartItem[], slug: string): CartItem[] {
  return items.filter(i => i.slug !== slug);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.price * i.qty, 0);
}

export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter(i => i && typeof i.slug === "string" && typeof i.name === "string" && Number(i.qty) > 0)
      .map(i => ({ slug: i.slug, name: i.name, price: Number(i.price) || 0, image: typeof i.image === "string" ? i.image : "", qty: Math.floor(Number(i.qty)) }));
  } catch {
    return [];
  }
}
