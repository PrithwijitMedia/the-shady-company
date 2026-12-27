"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import type { NewCartItem } from "@/lib/cart";

/** "Add to cart" until the piece is in the cart; then − quantity + with a link to the cart. */
export default function AddToCartButton({ item }: { item: NewCartItem }) {
  const { items, add, setQty, ready } = useCart();
  const qty = items.find(i => i.slug === item.slug)?.qty ?? 0;
  const base = "min-h-[52px] text-[13px] tracking-[0.2em] uppercase transition-colors";

  if (!ready || qty === 0) {
    return (
      <button type="button" onClick={() => add(item)} className={`w-full px-6 bg-ink text-paper hover:bg-accent ${base}`}>
        Add to cart
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-stretch bg-ink text-paper" role="group" aria-label={`Quantity of ${item.name} in cart`}>
        <button
          type="button"
          aria-label={qty === 1 ? `Remove ${item.name} from cart` : `One fewer ${item.name}`}
          onClick={() => setQty(item.slug, qty - 1)}
          className={`w-[52px] text-xl hover:bg-accent ${base}`}
        >
          −
        </button>
        <span aria-live="polite" className={`flex-1 flex items-center justify-center ${base}`}>
          {qty} in cart
        </span>
        <button type="button" aria-label={`One more ${item.name}`} onClick={() => setQty(item.slug, qty + 1)} className={`w-[52px] text-xl hover:bg-accent ${base}`}>
          +
        </button>
      </div>
      <Link href="/cart" className="text-[14px] text-muted underline hover:text-ink self-start">
        View cart
      </Link>
    </div>
  );
}
