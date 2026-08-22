"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { MediaCard } from "@/components/media-card";
import type { MediaTitle } from "@/types/media";

export function MediaRail({ title, eyebrow, items, wide = false }: { title: string; eyebrow?: string; items: MediaTitle[]; wide?: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => rail.current?.scrollBy({ left: direction * (rail.current.clientWidth * .82), behavior: "smooth" });
  return (
    <section className="rail-section">
      <div className="section-heading"><div>{eyebrow ? <small>{eyebrow}</small> : null}<h2>{title}</h2></div><div className="rail-controls"><button onClick={() => move(-1)} aria-label={`Previous ${title}`}><ChevronLeft /></button><button onClick={() => move(1)} aria-label={`Next ${title}`}><ChevronRight /></button></div></div>
      <div className={wide ? "media-rail wide-rail" : "media-rail"} ref={rail}>{items.map((media) => <MediaCard key={media.id} media={media} wide={wide} />)}</div>
    </section>
  );
}
