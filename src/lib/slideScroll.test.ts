import { describe, expect, it } from "vitest";
import { slideFromScroll, scrollForSlide } from "./slideScroll";

// Section 4 slides tall in a 1000px viewport: 3000px of scrolling to move through 4 slides.
const box = { top: 0, height: 4000, viewport: 1000, count: 4 };

describe("slideFromScroll", () => {
  it("starts on the first slide", () => {
    expect(slideFromScroll({ ...box, top: 0 })).toBe(0);
    expect(slideFromScroll({ ...box, top: 200 })).toBe(0);
  });
  it("moves one slide per viewport scrolled", () => {
    expect(slideFromScroll({ ...box, top: -999 })).toBe(1);
    expect(slideFromScroll({ ...box, top: -1600 })).toBe(2);
  });
  it("stays on the last slide past the end", () => {
    expect(slideFromScroll({ ...box, top: -2999 })).toBe(3);
    expect(slideFromScroll({ ...box, top: -9000 })).toBe(3);
  });
  it("handles a single slide", () => {
    expect(slideFromScroll({ top: -50, height: 1000, viewport: 1000, count: 1 })).toBe(0);
  });
});

describe("scrollForSlide", () => {
  it("lands in the middle of that slide's stretch of scrolling", () => {
    // 3000px of scrolling shared by 4 slides = 750px each; slide 2 spans 1500–2250.
    expect(scrollForSlide({ sectionTop: 0, height: 4000, viewport: 1000, count: 4 }, 2)).toBe(1875);
    expect(scrollForSlide({ sectionTop: 100, height: 4000, viewport: 1000, count: 4 }, 0)).toBe(475);
  });
  it("round-trips with slideFromScroll", () => {
    for (let n = 0; n < 4; n++) {
      const y = scrollForSlide({ sectionTop: 0, height: 4000, viewport: 1000, count: 4 }, n);
      expect(slideFromScroll({ top: -y, height: 4000, viewport: 1000, count: 4 })).toBe(n);
    }
  });
});
