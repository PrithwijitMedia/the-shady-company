"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { driveToImageUrl } from "@/lib/images";
import { scrollForSlide, slideFromScroll } from "@/lib/slideScroll";
import type { SlideView } from "@/lib/homeData";

export const SLIDE_EVENT = "shady:slide";

declare global {
  interface Window {
    __shadySlideCause?: string;
  }
}

/**
 * Full-screen product slideshow driven by scrolling: the picture stays pinned while the page
 * scrolls through one slide per screen, then the page carries on below.
 * Tells the page which cause the current slide belongs to.
 */
export default function FullscreenSlideshow({ slides }: { slides: SlideView[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setIndex(slideFromScroll({ top: r.top, height: r.height, viewport: window.innerHeight, count }));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [count]);

  useEffect(() => {
    const cause = slides[index]?.causeSlug || "";
    window.__shadySlideCause = cause;
    window.dispatchEvent(new CustomEvent(SLIDE_EVENT, { detail: { causeSlug: cause } }));
  }, [index, slides]);

  const go = useCallback(
    (n: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const target = Math.max(0, Math.min(count - 1, n));
      const r = el.getBoundingClientRect();
      const top = scrollForSlide({ sectionTop: r.top + window.scrollY, height: r.height, viewport: window.innerHeight, count }, target);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    },
    [count]
  );

  if (count === 0) return null;
  const slide = slides[index];
  const last = index === count - 1;

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Latest products"
      className="relative -mt-[88px] bg-[#2B2620]"
      style={{ height: `${count * 100}svh` }}
    >
      <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden text-white">
        {slides.map((s, i) =>
          s.image ? (
            <img
              key={s.slug}
              src={driveToImageUrl(s.image)}
              alt=""
              aria-hidden={i !== index}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
            />
          ) : null
        )}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-black/70 to-transparent" />

        <div className="absolute left-5 md:left-14 bottom-10 md:bottom-14 flex items-center gap-4 md:gap-6">
          <button type="button" aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)} className="w-11 h-11 rounded-full border border-white/60 text-lg hover:bg-white/10 disabled:opacity-40">‹</button>
          <div className="flex items-center gap-2.5">
            {slides.map((s, i) => (
              <button key={s.slug} type="button" aria-label={`Slide ${i + 1}: ${s.name}`} aria-current={i === index} onClick={() => go(i)} className="h-11 flex items-center">
                <span className={`block h-[2px] transition-all duration-300 ${i === index ? "w-12 bg-white" : "w-5 bg-white/45"}`} />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next slide" disabled={last} onClick={() => go(index + 1)} className="w-11 h-11 rounded-full border border-white/60 text-lg hover:bg-white/10 disabled:opacity-40">›</button>
          <span className="hidden sm:inline text-[13px] tracking-[0.2em]">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <Link href={`/products/${slide.slug}`} className="absolute right-5 md:right-14 bottom-28 md:bottom-14 max-w-[70%] text-right flex flex-col gap-2 hover:opacity-90">
          {(slide.month || slide.causeName) && (
            <span className="text-[12px] tracking-[0.24em] uppercase opacity-85">
              {[slide.month, slide.causeName && `for ${slide.causeName}`].filter(Boolean).join(" · ")}
            </span>
          )}
          <span className="display-font text-[40px] md:text-[56px] leading-none">{slide.name}</span>
          <span className="text-[13px] tracking-[0.2em] uppercase">View product →</span>
        </Link>

        <div aria-hidden="true" className={`hidden md:flex absolute left-1/2 -translate-x-1/2 bottom-8 flex-col items-center gap-2 text-[11px] tracking-[0.3em] uppercase transition-opacity duration-500 ${last ? "opacity-0" : "opacity-80"}`}>
          Scroll
          <span className="block w-px h-8 bg-white/70" />
        </div>
      </div>
    </section>
  );
}
