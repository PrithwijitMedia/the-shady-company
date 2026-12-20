export type VideoSource = { kind: "iframe" | "video"; src: string };

/** Works out how to show a video link: Google Drive and YouTube embed in an iframe, files play natively. */
export function videoSource(url?: string): VideoSource | null {
  if (!url || !url.trim()) return null;
  const drive = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
  if (drive) return { kind: "iframe", src: `https://drive.google.com/file/d/${drive[1]}/preview` };
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  if (yt) {
    const id = yt[1];
    return { kind: "iframe", src: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1` };
  }
  return { kind: "video", src: url.trim() };
}
