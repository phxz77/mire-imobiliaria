"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import type { PropertyImage } from "@/lib/types";

export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const ordered = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const current = ordered[index];

  if (!current) {
    return <div className="flex aspect-[4/3] items-center justify-center bg-ink font-serif text-3xl tracking-[0.2em] text-paper">MIRE</div>;
  }

  function step(direction: number) {
    setIndex((value) => (value + direction + ordered.length) % ordered.length);
  }

  return (
    <div>
      <div className="relative aspect-[4/3] bg-ink sm:aspect-[16/10]">
        <Image src={current.url} alt={current.alt || title} fill priority sizes="(min-width: 1024px) 68vw, 100vw" className="object-cover" />
        {ordered.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-paper/90 text-ink">
              <ChevronLeft />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-paper/90 text-ink">
              <ChevronRight />
            </button>
          </>
        )}
        <p className="absolute bottom-3 right-3 bg-ink/80 px-2 py-1 text-[11px] tracking-[0.14em] text-paper">
          {index + 1} / {ordered.length}
        </p>
      </div>
      {ordered.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ordered.map((image, imageIndex) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setIndex(imageIndex)}
              aria-label={`Abrir foto ${imageIndex + 1}`}
              aria-current={imageIndex === index ? "true" : undefined}
              className={cn("relative aspect-[4/3] overflow-hidden bg-ink", imageIndex === index && "ring-2 ring-brass")}
            >
              <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
