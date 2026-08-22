"use client";

import Link from "next/link";
import { Check, Info, Plus, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Artwork } from "@/components/artwork";
import type { MediaTitle } from "@/types/media";

function readList() {
  try { return JSON.parse(localStorage.getItem("skybox-list") ?? "[]") as string[]; } catch { return []; }
}

export function MediaCard({ media, wide = false }: { media: MediaTitle; wide?: boolean }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(readList().includes(media.id)), [media.id]);
  function toggleList() {
    const current = readList();
    const next = current.includes(media.id) ? current.filter((id) => id !== media.id) : [...current, media.id];
    localStorage.setItem("skybox-list", JSON.stringify(next));
    setSaved(next.includes(media.id));
    window.dispatchEvent(new Event("skybox-list-change"));
  }
  return (
    <article className={wide ? "media-card card-wide" : "media-card"} style={{ "--accent": media.accent, "--accent-soft": media.accentSoft } as React.CSSProperties}>
      <Link className="card-art" href={`/${media.kind === "series" ? "series" : "movie"}/${media.slug}`} aria-label={`View ${media.title}`}>
        <Artwork visual={media.visual} title={media.title} />
        <div className="card-shade" />
        <div className="card-title"><small>{media.eyebrow ?? "SKYBOX"}</small><strong>{media.title}</strong></div>
        {media.progress ? <span className="progress"><i style={{ width: `${media.progress}%` }} /></span> : null}
      </Link>
      <div className="card-details">
        <div className="card-actions">
          <Link href={`/watch/${media.kind}/${media.id}`} className="round-action primary" aria-label={`Play ${media.title}`}><Play size={16} fill="currentColor" /></Link>
          <button className="round-action" onClick={toggleList} aria-label={saved ? "Remove from my list" : "Add to my list"}>{saved ? <Check size={17} /> : <Plus size={17} />}</button>
          <Link href={`/${media.kind === "series" ? "series" : "movie"}/${media.slug}`} className="round-action push" aria-label="More information"><Info size={17} /></Link>
        </div>
        <div className="card-meta"><b>{media.progress ? "Pick up where you left off" : "Recommended"}</b><span>{media.maturity}</span><span>{media.quality}</span></div>
        <p>{media.genres.slice(0, 3).join(" · ")}</p>
      </div>
    </article>
  );
}
