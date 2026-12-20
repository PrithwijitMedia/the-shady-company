"use client";

import { useState } from "react";
import Media from "./Media";
import { driveToImageUrl } from "@/lib/images";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const list = images.filter(Boolean);
  const [current, setCurrent] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <Media image={list[current]} alt={name} className="aspect-[4/3] w-full" />
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {list.map((img, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show picture ${i + 1} of ${name}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className={`aspect-square overflow-hidden bg-slot outline-offset-2 ${i === current ? "outline outline-1 outline-ink" : "opacity-80 hover:opacity-100"}`}
            >
              <img src={driveToImageUrl(img)} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
