"use client";

import { useEffect, useState } from "react";

export interface TimelineEntry {
  id: string;
  label: string;
  sub?: string;
  heading?: string;
}

/**
 * Sticky vertical timeline. Highlights the entry whose section (an element with that id) is in view.
 * Hidden on narrow screens.
 */
export default function Timeline({ entries, label }: { entries: TimelineEntry[]; label: string }) {
  const [active, setActive] = useState(entries[0]?.id);

  useEffect(() => {
    const onScroll = () => {
      let current = entries[0]?.id;
      for (const e of entries) {
        const el = document.getElementById(e.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) current = e.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <nav aria-label={label} className="hidden lg:flex flex-col w-40 shrink-0 sticky top-[136px] self-start mt-[200px] border-l border-rule">
      {entries.map(e => {
        const on = e.id === active;
        return (
          <div key={e.id} className="flex flex-col">
            {e.heading && <span className="ml-5 my-2 text-[12px] tracking-[0.2em] text-muted">{e.heading}</span>}
            <a
              href={`#${e.id}`}
              aria-current={on ? "location" : undefined}
              className={`relative flex flex-col justify-center min-h-11 pl-5 py-1.5 ${on ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[5px] top-1/2 -translate-y-1/2 w-[9px] h-[9px] rounded-full border border-ink transition-colors ${on ? "bg-ink" : "bg-paper"}`}
              />
              <span className={`text-[14px] ${on ? "font-medium" : ""}`}>{e.label}</span>
              {e.sub && <span className="text-[12px] text-muted">{e.sub}</span>}
            </a>
          </div>
        );
      })}
    </nav>
  );
}
