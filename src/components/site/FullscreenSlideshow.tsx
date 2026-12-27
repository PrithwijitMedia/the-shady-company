"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { driveToImageUrl } from "@/lib/images";
import type { SlideView } from "@/lib/homeData";

export const SLIDE_EVENT = "shady:slide";
const AUTOPLAY_MS = 6000;

declare global {
  interface Window {
    __shadySlideCause?: string;
  }
}

function announceCause(slide: SlideView | undefined) {
  const cause = slide?.causeSlug || "";
  window.__shadySlideCause = cause;
  window.dispatchEvent(new CustomEvent(SLIDE_EVENT, { detail: { causeSlug: cause } }));
}

function Caption({ slide }: { slide: SlideView }) {
  return (
    <>
      {(slide.month || slide.causeName) && (
        <span className="text-[11px] md:text-[12px] tracking-[0.24em] uppercase opacity-85">
          {[slide.month, slide.causeName && `for ${slide.causeName}`].filter(Boolean).join(" · ")}
        </span>
      )}
      <span className="display-font leading-none text-[40px] md:text-[56px]">{slide.name}</span>
      <span className="text-[12px] md:text-[13px] tracking-[0.2em] uppercase">View product →</span>
    </>
  );
}

/**
 * The latest products at the top of the home page.
 * A full-screen slideshow with arrows, dots, swipe and a gentle autoplay. On upright phones the photo
 * keeps a landscape shape, with the caption and controls stacked beneath it.
 * Tells the page which cause the shown product belongs to.
 */
export default function FullscreenSlideshow({ slides }: { slides: SlideView[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  // The shown slide decides the cause.
  useEffect(() => {
    announceCause(slides[index]);
  }, [index, slides]);

  // Move on by itself unless the visitor is using it or prefers no motion.
  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setIndex(i => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, count]);

  if (count === 0) return null;

  const slide = slides[index];
  const go = (n: number) => setIndex(((n % count) + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Latest products"
      className="relative -mt-[88px] h-[100svh] min-h-[560px] overflow-hidden bg-[#2B2620] text-white portrait-phone:h-auto portrait-phone:min-h-0 portrait-phone:pt-[88px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={e => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={e => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {/* Full screen on wide screens; on upright phones the photo keeps a landscape shape */}
      <div className="absolute inset-0 portrait-phone:relative portrait-phone:inset-auto portrait-phone:aspect-[3/2] overflow-hidden">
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
      </div>
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent portrait-phone:hidden" />
      <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-black/70 to-transparent portrait-phone:hidden" />

      {/* Over the photo on wide screens; below it, caption first, on upright phones */}
      <div className="contents portrait-phone:flex portrait-phone:flex-col-reverse portrait-phone:gap-6 portrait-phone:px-5 portrait-phone:pt-6 portrait-phone:pb-8">
        <div className="absolute left-5 md:left-14 bottom-10 md:bottom-14 flex items-center gap-4 md:gap-6 portrait-phone:static">
          <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className="w-11 h-11 rounded-full border border-white/60 text-lg hover:bg-white/10">‹</button>
          <div className="flex items-center gap-2.5">
            {slides.map((s, i) => (
              <button key={s.slug} type="button" aria-label={`Slide ${i + 1}: ${s.name}`} aria-current={i === index} onClick={() => go(i)} className="h-11 flex items-center">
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
          className="absolute right-5 md:right-14 bottom-28 md:bottom-14 max-w-[70%] text-right flex flex-col gap-2 hover:opacity-90 portrait-phone:static portrait-phone:max-w-none portrait-phone:text-left portrait-phone:min-h-[124px] portrait-phone:justify-end"
        >
          <Caption slide={slide} />
        </Link>
      </div>
    </section>
  );
}
