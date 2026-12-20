import { describe, expect, it } from "vitest";
import { videoSource } from "./media";

describe("videoSource", () => {
  it("turns a Drive share link into its preview embed", () => {
    expect(videoSource("https://drive.google.com/file/d/ABC123/view?usp=drive_link")).toEqual({
      kind: "iframe",
      src: "https://drive.google.com/file/d/ABC123/preview"
    });
  });
  it("embeds YouTube links muted and looping", () => {
    expect(videoSource("https://youtu.be/xyz987")?.src).toBe(
      "https://www.youtube.com/embed/xyz987?autoplay=1&mute=1&loop=1&playlist=xyz987&controls=0&playsinline=1"
    );
    expect(videoSource("https://www.youtube.com/watch?v=xyz987")?.kind).toBe("iframe");
  });
  it("plays direct video files natively", () => {
    expect(videoSource("https://cdn.example.com/clip.mp4")).toEqual({ kind: "video", src: "https://cdn.example.com/clip.mp4" });
  });
  it("returns null for empty input", () => {
    expect(videoSource("")).toBeNull();
    expect(videoSource(undefined)).toBeNull();
  });
});
