import Link from "next/link";
import Media from "@/components/site/Media";

/** Text beside a picture or video. Optional: eyebrow, video, linkText + linkHref ("More →"). */
export default function SplitRenderer({ block }: { block: any }) {
  return (
    <section className="max-w-[1200px] mx-auto px-6 md:px-12 py-20 md:py-28">
      <div className={`flex flex-wrap gap-12 md:gap-[72px] items-center ${block.imageLeft === false ? "flex-row-reverse" : ""}`}>
        <Media image={block.image} video={block.video} alt={block.title || ""} className="flex-[1_1_420px] min-w-0 aspect-square" />
        <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-6 max-w-[460px]">
          {block.eyebrow && <span className="eyebrow">{block.eyebrow}</span>}
          {block.title && <h2 className="display-font font-normal text-[40px] md:text-[48px] leading-[1.1]">{block.title}</h2>}
          {block.content && <p className="text-[17px] leading-[1.7] text-muted whitespace-pre-line">{block.content}</p>}
          {block.linkText && block.linkHref && (
            <Link href={block.linkHref} className="more-link">
              {block.linkText}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
