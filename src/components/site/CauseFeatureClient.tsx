"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Media from "./Media";
import { SLIDE_EVENT } from "./FullscreenSlideshow";
import type { CauseView } from "@/lib/homeData";

export default function CauseFeatureClient({
  causes,
  initialSlug,
  eyebrow,
  linkText
}: {
  causes: CauseView[];
  initialSlug: string;
  eyebrow: string;
  linkText: string;
}) {
  const [slug, setSlug] = useState(initialSlug);

  useEffect(() => {
    const known = (s?: string) => !!s && causes.some(c => c.slug === s);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value read once after hydration
    if (known(window.__shadySlideCause)) setSlug(window.__shadySlideCause!);
    const onSlide = (e: Event) => {
      const next = (e as CustomEvent<{ causeSlug?: string }>).detail?.causeSlug;
      if (known(next)) setSlug(next!);
    };
    window.addEventListener(SLIDE_EVENT, onSlide);
    return () => window.removeEventListener(SLIDE_EVENT, onSlide);
  }, [causes]);

  const cause = causes.find(c => c.slug === slug) || causes[0];
  if (!cause) return null;

  return (
    <section aria-label={eyebrow} className="max-w-[1200px] mx-auto px-6 md:px-12 py-20 md:py-28 flex flex-col gap-12">
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-rule pt-6">
        <span className="eyebrow">{eyebrow}</span>
        {cause.period && <span className="text-[14px] text-muted">{cause.period}</span>}
      </div>
      <div key={cause.slug} className="flex flex-wrap gap-12 md:gap-[72px] items-center animate-[fadeIn_.6s_ease] motion-reduce:animate-none">
        <Media image={cause.coverImage} video={cause.video} alt={cause.name} className="flex-[1_1_420px] min-w-0 aspect-square" />
        <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-6 max-w-[460px]">
          <h2 className="display-font font-normal text-[40px] md:text-[48px] leading-[1.1]">{cause.name}</h2>
          {cause.ngoName && (
            <span className="text-[15px]">
              In partnership with{" "}
              {cause.ngoUrl ? (
                <a href={cause.ngoUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
                  {cause.ngoName}
                </a>
              ) : (
                cause.ngoName
              )}
            </span>
          )}
          {cause.description && <p className="text-[17px] leading-[1.7] text-muted whitespace-pre-line">{cause.description}</p>}
          <Link href={`/causes#${cause.slug}`} className="more-link">
            {linkText}
          </Link>
        </div>
      </div>
    </section>
  );
}
