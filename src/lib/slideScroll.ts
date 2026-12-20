// A scroll-driven slideshow: its section is `count` screens tall and its picture stays pinned.
// The scrolling it takes (height - viewport) is shared equally between the slides.

interface Box {
  /** Section's top relative to the viewport (getBoundingClientRect().top). */
  top: number;
  height: number;
  viewport: number;
  count: number;
}

export function slideFromScroll({ top, height, viewport, count }: Box): number {
  if (count <= 1) return 0;
  const range = Math.max(1, height - viewport);
  const progress = Math.min(1, Math.max(0, -top / range));
  return Math.min(count - 1, Math.floor(progress * count));
}

export function scrollForSlide(
  { sectionTop, height, viewport, count }: { sectionTop: number; height: number; viewport: number; count: number },
  index: number
): number {
  const range = Math.max(0, height - viewport);
  const step = count > 0 ? range / count : 0;
  return Math.round(sectionTop + (index + 0.5) * step);
}
