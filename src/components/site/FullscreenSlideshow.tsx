"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { driveToImageUrl } from "@/lib/images";
import type { SlideView } from "@/lib/homeData";

export const SLIDE_EVENT = "shady:slide";
const AUTOPLAY_MS = 6000;
const PORTRAIT_PHONE = "(max-width: 767px) and (orientation: portrait)";

declare global {
  interface Window {
    __shadySlideCause?: string;
  }
}

function usePortraitPhone(): boolean {
  return useSyncExternalStore(
    onChange => {
      const mq = window.matchMedia(PORTRAIT_PHONE);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(PORTRAIT_PHONE).matches,
    () => false
  );
}

function announceCause(slide: SlideView | undefined) {
  const cause = slide?.causeSlug || "";
  window.__shadySlideCause = cause;
  window.dispatchEvent(new CustomEvent(SLIDE_EVENT, { detail: { causeSlug: cause } }));
}

function Caption({ slide, large }: { slide: SlideView; large?: boolean }) {
  return (
    <>
      {(slide.month || slide.causeName) && (
        <span className="text-[11px] md:text-[12px] tracking-[0.24em] uppercase opacity-85">
          {[slide.month, slide.causeName && `for ${slide.causeName}`].filter(Boolean).join(" · ")}
        </span>
      )}
      <span className={`display-font leading-none ${large ? "text-[40px] md:text-[56px]" : "text-[28px]"}`}>{slide.name}</span>
      <span className="text-[12px] md:text-[13px] tracking-[0.2em] uppercase">View product →</span>
    </>
  );
}

/**
 * The latest products at the top of the home page.
 * Wide screens: a full-screen slideshow with arrows, dots, swipe and a gentle autoplay.
 * Phones held upright: the photos shrink to landscape cards stacked one above the other.
 * Either way it tells the page which cause the product in view belongs to.
 */
export default function FullscreenSlideshow({ slides }: { slides: SlideView[] }) {
  const portrait = usePortraitPhone();
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Slideshow: the shown slide decides the cause.
  useEffect(() => {
    if (!portrait) announceCause(slides[index]);
  }, [index, slides, portrait]);

  // Slideshow: move on by itself unless the visitor is using it or prefers no motion.
  useEffect(() => {
    if (portrait || paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setIndex(i => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, portrait, count]);

  // Stacked cards: the card nearest the middle of the screen decides the cause.
  useEffect(() => {
    if (!portrait) return;
    announceCause(slides[0]);
    const io = new IntersectionObserver(
      entries => {
        const hit = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) announceCause(slides[Number((hit.target as HTMLElement).dataset.index)]);
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.5, 1] }
    );
    cardRefs.current.forEach(el => el && io.observe(el));
    return () => io.disconnect();
  }, [portrait, slides]);

  if (count === 0) return null;

  if (portrait) {
    return (
      <section aria-label="Latest products" className="-mt-[88px] pt-[88px] bg-[#2B2620]">
        <div className="flex flex-col gap-[3px]">
          {slides.map((s, i) => (
            <Link
              key={s.slug}
              href={`/products/${s.slug}`}
              data-index={i}
              ref={el => {
                cardRefs.current[i] = el;
              }}
              className="relative block aspect-[3/2] overflow-hidden text-white"
            >
              {s.image && <img src={driveToImageUrl(s.image)} alt="" className="absolute inset-0 w-full h-full object-cover" />}
              <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute left-5 right-5 bottom-5 flex flex-col gap-1.5">
                <Caption slide={s} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const slide = slides[index];
  const go = (n: number) => setIndex(((n % count) + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Latest products"
      className="relative -mt-[88px] h-[100svh] min-h-[560px] overflow-hidden bg-[#2B2620] text-white"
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

      <Link href={`/products/${slide.slug}`} className="absolute right-5 md:right-14 bottom-28 md:bottom-14 max-w-[70%] text-right flex flex-col gap-2 hover:opacity-90">
        <Caption slide={slide} large />
      </Link>
    </section>
  );
}
