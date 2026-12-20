"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { driveToImageUrl } from "@/lib/images";
import type { SlideView } from "@/lib/homeData";

export const SLIDE_EVENT = "shady:slide";

declare global {
  interface Window {
    __shadySlideCause?: string;
  }
}

/** Full-screen slideshow of products. Tells the page which cause the current slide belongs to. */
export default function FullscreenSlideshow({ slides, autoPlay = true, seconds = 6 }: { slides: SlideView[]; autoPlay?: boolean; seconds?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = slides.length;

  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!autoPlay || paused || reduced || count < 2) return;
    timer.current = setInterval(() => setIndex(i => (i + 1) % count), Math.max(3, seconds) * 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [autoPlay, paused, reduced, count, seconds]);

  useEffect(() => {
    const cause = slides[index]?.causeSlug || "";
    window.__shadySlideCause = cause;
    window.dispatchEvent(new CustomEvent(SLIDE_EVENT, { detail: { causeSlug: cause } }));
  }, [index, slides]);

  if (count === 0) return null;
  const slide = slides[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Latest products"
      className="relative -mt-[88px] h-[100svh] min-h-[560px] overflow-hidden bg-[#2B2620] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) =>
        s.image ? (
          <img
            key={s.slug}
            src={driveToImageUrl(s.image)}
            alt=""
            aria-hidden={i !== index}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ) : null
      )}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-black/70 to-transparent" />

      <div className="absolute left-5 md:left-14 bottom-10 md:bottom-14 flex items-center gap-4 md:gap-6">
        <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className="w-11 h-11 rounded-full border border-white/60 text-lg hover:bg-white/10">‹</button>
        <div className="flex items-center gap-2.5">
          {slides.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              aria-label={`Slide ${i + 1}: ${s.name}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className="h-11 flex items-center"
            >
              <span className={`block h-[2px] transition-all duration-300 ${i === index ? "w-12 bg-white" : "w-5 bg-white/45"}`} />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className="w-11 h-11 rounded-full border border-white/60 text-lg hover:bg-white/10">›</button>
        <span className="hidden sm:inline text-[13px] tracking-[0.2em]">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>

      <Link
        href={`/products/${slide.slug}`}
        className="absolute right-5 md:right-14 bottom-28 md:bottom-14 max-w-[70%] text-right flex flex-col gap-2 hover:opacity-90"
      >
        {(slide.month || slide.causeName) && (
          <span className="text-[12px] tracking-[0.24em] uppercase opacity-85">
            {[slide.month, slide.causeName && `for ${slide.causeName}`].filter(Boolean).join(" · ")}
          </span>
        )}
        <span className="display-font text-[40px] md:text-[56px] leading-none">{slide.name}</span>
        <span className="text-[13px] tracking-[0.2em] uppercase">View product →</span>
      </Link>
    </section>
  );
}
