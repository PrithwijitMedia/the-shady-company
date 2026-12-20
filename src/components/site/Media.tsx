import { driveToImageUrl } from "@/lib/images";
import { videoSource } from "@/lib/media";

interface Props {
  image?: string;
  video?: string;
  alt?: string;
  className?: string;
  label?: string;
}

/** A framed picture or video that fills its box; shows a quiet placeholder when neither is set. */
export default function Media({ image, video, alt = "", className = "", label }: Props) {
  const v = videoSource(video);
  const box = `relative overflow-hidden bg-slot ${className}`;

  if (v?.kind === "iframe") {
    return (
      <div className={box}>
        <iframe src={v.src} title={alt || "Video"} allow="autoplay; encrypted-media" allowFullScreen className="absolute inset-0 w-full h-full border-0" />
      </div>
    );
  }
  if (v?.kind === "video") {
    return (
      <div className={box}>
        <video src={v.src} poster={image ? driveToImageUrl(image) : undefined} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
      </div>
    );
  }
  if (image) {
    return (
      <div className={box}>
        <img src={driveToImageUrl(image)} alt={alt} className="absolute inset-0 w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`${box} flex items-center justify-center text-muted text-sm`} aria-hidden={!label}>
      {label}
    </div>
  );
}
