"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useDeferredValue, useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MediaCard } from "@/components/media-card";
import { titles } from "@/lib/catalog";

export function SearchExperience() {
  const [query, setQuery] = useState("");
  useEffect(() => setQuery(new URLSearchParams(window.location.search).get("q") ?? ""), []);
  const normalized = useDeferredValue(query).toLowerCase().trim();
  const wantsShort = /under 90|short/.test(normalized);
  const wantsAfrican = /african/.test(normalized);
  const wantsSwahili = /swahili|kiswahili/.test(normalized);
  const wantsMovies = /\bmovies?\b/.test(normalized);
  const wantsSeries = /\b(series|shows?)\b/.test(normalized);
  const year = normalized.match(/20\d{2}/)?.[0];
  const results = titles.filter((item) => {
    const searchable = [item.title,item.kind,item.year,item.country,item.language,item.director,...item.genres,...(item.cast ?? [])].join(" ").toLowerCase();
    const terms = normalized.replace(/african|swahili|kiswahili|movies?|series|shows?|under 90 minutes?|20\d{2}/g, "").trim().split(/\s+/).filter(Boolean);
    const africanCountries = ["Kenya", "Nigeria", "South Africa", "Ghana", "Tanzania", "Uganda"];
    return (!wantsShort || (item.runtimeMinutes ?? 999) < 90)
      && (!wantsAfrican || africanCountries.includes(item.country ?? ""))
      && (!wantsSwahili || item.language === "Kiswahili")
      && (!wantsMovies || item.kind === "movie")
      && (!wantsSeries || item.kind === "series")
      && (!year || item.year === Number(year))
      && terms.every((term) => searchable.includes(term));
  });
  return <main><Header/><section className="search-page"><div className="search-box"><Search/><input autoFocus value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="What do you want to watch?" aria-label="Search SkyBox"/>{query?<button onClick={()=>setQuery("")} aria-label="Clear search"><X/></button>:null}</div>{!query?<div className="search-suggestions"><small>TRY SOMETHING LIKE</small>{["African comedy","Action movies 2025","Swahili movies","Movies under 90 minutes"].map((suggestion)=><button onClick={()=>setQuery(suggestion)} key={suggestion}>{suggestion}</button>)}</div>:null}<div className="search-tools"><span>{query?`${results.length} results for “${query}”`:"Popular right now"}</span><button><SlidersHorizontal size={16}/> Structured search</button></div><div className="catalog-grid search-grid">{results.map((item)=><MediaCard key={item.id} media={item}/>)}</div>{results.length===0?<div className="empty-state"><h2>No stories found</h2><p>Try a title, actor, genre, country or language.</p></div>:null}</section><Footer/></main>;
}
