"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { driveToImageUrl } from "@/lib/images";

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function CartPage() {
  const { items, ready, subtotal, setQty, remove } = useCart();

  return (
    <div className="max-w-[1100px] mx-auto px-6 md:px-12 pt-24 pb-10">
      <h1 className="display-font text-6xl md:text-7xl font-normal leading-none mb-14">Cart</h1>

      {!ready ? null : items.length === 0 ? (
        <div className="flex flex-col gap-6 border-t border-rule pt-10">
          <p className="text-[17px] text-muted">Your cart is empty.</p>
          <Link href="/products" className="more-link">See the products →</Link>
        </div>
      ) : (
        <div className="flex flex-wrap gap-16 items-start">
          <ul className="flex-[999_1_520px] min-w-0 border-t border-rule">
            {items.map(item => (
              <li key={item.slug} className="flex gap-6 py-8 border-b border-rule">
                <Link href={`/products/${item.slug}`} className="shrink-0">
                  {item.image ? (
                    <img src={driveToImageUrl(item.image)} alt="" className="w-28 h-28 object-cover bg-slot" />
                  ) : (
                    <div className="w-28 h-28 bg-slot" />
                  )}
                </Link>
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  <div className="flex justify-between gap-4">
                    <Link href={`/products/${item.slug}`} className="display-font text-[28px] leading-tight hover:text-accent">
                      {item.name}
                    </Link>
                    <span className="text-[17px] whitespace-nowrap">{rupees(item.price * item.qty)}</span>
                  </div>
                  <div className="flex items-center gap-4 text-[15px]">
                    <label htmlFor={`qty-${item.slug}`} className="text-muted">Quantity</label>
                    <div className="flex items-center border border-rule">
                      <button type="button" aria-label={`One fewer ${item.name}`} onClick={() => setQty(item.slug, item.qty - 1)} className="w-11 h-11 hover:bg-[#EAE4D8]">−</button>
                      <input
                        id={`qty-${item.slug}`}
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={e => setQty(item.slug, Number(e.target.value) || 1)}
                        className="w-12 h-11 text-center bg-transparent [appearance:textfield]"
                      />
                      <button type="button" aria-label={`One more ${item.name}`} onClick={() => setQty(item.slug, item.qty + 1)} className="w-11 h-11 hover:bg-[#EAE4D8]">+</button>
                    </div>
                    <button type="button" onClick={() => remove(item.slug)} className="ml-auto underline text-muted hover:text-ink min-h-11">
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="flex-[1_1_300px] flex flex-col gap-5 border border-rule p-8">
            <div className="flex justify-between text-[17px]">
              <span>Subtotal</span>
              <span>{rupees(subtotal)}</span>
            </div>
            <p className="text-[14px] text-muted leading-relaxed">Online payment is coming soon. Until then, send us an enquiry and we&apos;ll get back to you.</p>
            <button type="button" disabled className="min-h-13 py-4 bg-ink/40 text-paper text-[13px] tracking-[0.2em] uppercase cursor-not-allowed">
              Checkout — coming soon
            </button>
            <Link href="/contact" className="min-h-13 py-4 border border-ink text-center text-[13px] tracking-[0.2em] uppercase hover:bg-ink hover:text-paper">
              Enquire about these
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
