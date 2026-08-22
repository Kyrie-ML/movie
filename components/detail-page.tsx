"use client";

import Link from "next/link";
import { Check, Play, Plus, Share2, Star } from "lucide-react";
import { useState } from "react";
import { Artwork } from "@/components/artwork";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MediaRail } from "@/components/media-rail";
import { titles } from "@/lib/catalog";
import type { MediaTitle } from "@/types/media";

export function DetailPage({ media }: { media: MediaTitle }) {
  const [saved,setSaved]=useState(false);
  return <main><Header /><section className="detail-hero" style={{"--detail-accent":media.accent} as React.CSSProperties}><div className="detail-art"><Artwork visual={media.visual} title={media.title} hero /></div><div className="detail-shade" /><div className="detail-content"><p className="original-kicker">{media.eyebrow ?? "FEATURED ON SKYBOX"}</p><h1>{media.title}</h1><div className="hero-meta"><strong>{media.rating?.toFixed(1)} Viewer rating</strong><span>{media.year}</span><span>{media.maturity}</span><span>{media.duration}</span><b>{media.quality}</b></div><p>{media.synopsis}</p><div className="hero-buttons"><Link href={`/watch/${media.kind}/${media.id}`} className="button button-primary"><Play fill="currentColor" size={18}/> {media.kind === "series" ? "Continue S1 E4" : "Watch now"}</Link><button className="button button-icon" onClick={()=>setSaved(!saved)} aria-label="Toggle my list">{saved?<Check/>:<Plus/>}</button><button className="button button-icon" aria-label="Share"><Share2 size={18}/></button></div></div></section><section className="detail-info"><div><h2>Story</h2><p>{media.synopsis} What begins as a journey into the unknown becomes a deeply human fight for memory, home and the people we choose to protect.</p></div><dl><div><dt>Genres</dt><dd>{media.genres.join(", ")}</dd></div><div><dt>Cast</dt><dd>{media.cast?.join(", ")}</dd></div><div><dt>Director</dt><dd>{media.director}</dd></div><div><dt>Language</dt><dd>{media.language} · Subtitles available</dd></div></dl><button className="rating"><Star size={18}/> Rate this title</button></section>{media.kind === "series" ? <EpisodeBrowser media={media} /> : null}<MediaRail title="More Like This" items={titles.filter((item)=>item.id!==media.id).slice(0,7)} /><Footer /></main>;
}

function EpisodeBrowser({media}:{media:MediaTitle}) {
  const [season,setSeason]=useState(1);
  const episodes=Array.from({length:6},(_,index)=>({number:index+1,title:["The Arrival","Fault Lines","No Safe Harbour","The Signal","After the Rain","The Crossing"][index],minutes:44+index,progress:index<3?100:index===3?42:0}));
  return <section className="episode-browser"><div className="episode-head"><div><small>EPISODE GUIDE</small><h2>{media.title}</h2></div><select value={season} onChange={(event)=>setSeason(Number(event.target.value))} aria-label="Select season"><option value={1}>Season 1</option><option value={2}>Season 2</option></select></div><div className="episode-list">{episodes.map((episode)=><Link href={`/watch/series/${media.id}`} className="episode-row" key={episode.number}><span className="episode-number">{episode.number.toString().padStart(2,"0")}</span><span className={`episode-still art-${media.visual}`}><i>{episode.progress ? `${episode.progress}%` : ""}</i></span><span className="episode-copy"><b>{episode.title}</b><small>{season === 1 ? "2026" : "Coming soon"} · {episode.minutes} min</small><p>{episode.number === 4 ? "The team follows the signal beneath the city as the storm closes in." : "A new clue brings the truth closer—and makes the cost of finding it clearer."}</p></span><Play size={17}/></Link>)}</div></section>
}
