"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import type { NewCartItem } from "@/lib/cart";

export default function AddToCartButton({ item }: { item: NewCartItem }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => {
          add(item);
          setAdded(true);
        }}
        className="w-full min-h-[52px] px-6 bg-ink text-paper text-[13px] tracking-[0.2em] uppercase hover:bg-accent transition-colors"
      >
        Add to cart
      </button>
      <p aria-live="polite" className="text-[14px] text-muted min-h-5">
        {added && (
          <>
            Added. <Link href="/cart" className="underline">View cart</Link>
          </>
        )}
      </p>
    </div>
  );
}
