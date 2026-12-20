"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  addItem,
  CART_KEY,
  CartItem,
  cartCount,
  cartSubtotal,
  NewCartItem,
  parseCart,
  removeItem,
  setQty as setItemQty
} from "@/lib/cart";

interface CartValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (item: NewCartItem, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
}

const CartContext = createContext<CartValue | null>(null);

function readStored(): CartItem[] {
  try {
    return parseCart(window.localStorage.getItem(CART_KEY));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value read once after hydration
    setItems(readStored());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setItems(parseCart(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (prev: CartItem[]) => CartItem[]) => {
    setItems(prev => {
      const next = fn(prev);
      try {
        window.localStorage.setItem(CART_KEY, JSON.stringify(next));
      } catch {
        // Storage can be blocked (private mode); the cart still works for this visit.
      }
      return next;
    });
  }, []);

  const value = useMemo<CartValue>(
    () => ({
      items,
      ready,
      count: cartCount(items),
      subtotal: cartSubtotal(items),
      add: (item, qty = 1) => update(prev => addItem(prev, item, qty)),
      setQty: (slug, qty) => update(prev => setItemQty(prev, slug, qty)),
      remove: slug => update(prev => removeItem(prev, slug))
    }),
    [items, ready, update]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
