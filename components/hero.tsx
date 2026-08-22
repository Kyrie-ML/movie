"use client";

import Link from "next/link";
import { Check, Info, Plus, Play, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { Artwork } from "@/components/artwork";
import type { MediaTitle } from "@/types/media";

export function Hero({ media }: { media: MediaTitle }) {
  const [muted, setMuted] = useState(true);
  const [saved, setSaved] = useState(false);
  return (
    <section className="hero">
      <div className="hero-art"><Artwork visual={media.visual} title={media.title} hero /></div>
      <div className="hero-vignette" />
      <div className="hero-content">
        <p className="original-kicker"><span className="brand-mark mini"><i /><i /></span> SKYBOX ORIGINAL</p>
        <h1>THE LAST<br /><em>HORIZON</em></h1>
        <div className="hero-meta"><strong>#1 in Kenya Today</strong><span>{media.year}</span><span>{media.maturity}</span><span>{media.duration}</span><b>{media.quality}</b></div>
        <p className="hero-copy">{media.synopsis}</p>
        <div className="hero-buttons">
          <Link href={`/watch/movie/${media.id}`} className="button button-primary"><Play fill="currentColor" size={19} /> Play</Link>
          <Link href={`/movie/${media.slug}`} className="button button-muted"><Info size={20} /> More Info</Link>
          <button className="button button-icon" aria-label={saved ? "Remove from my list" : "Add to my list"} onClick={() => setSaved((value) => !value)}>{saved ? <Check /> : <Plus />}</button>
        </div>
      </div>
      <button className="hero-sound" aria-label={muted ? "Unmute preview" : "Mute preview"} onClick={() => setMuted((value) => !value)}>{muted ? <VolumeX /> : <Volume2 />}</button>
      <div className="hero-pagination"><i className="active" /><i /><i /><i /></div>
    </section>
  );
}
