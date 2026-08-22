"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { MediaCard } from "@/components/media-card";
import type { MediaTitle } from "@/types/media";

type SortMode = "popular" | "newest" | "rating" | "shortest";

export function CatalogExplorer({ items }: { items: MediaTitle[] }) {
  const [genre,setGenre]=useState("All");
  const [country,setCountry]=useState("All");
  const [language,setLanguage]=useState("All");
  const [year,setYear]=useState("All");
  const [rating,setRating]=useState("All");
  const [runtime,setRuntime]=useState("All");
  const [quality,setQuality]=useState("All");
  const [sort,setSort]=useState<SortMode>("popular");
  const [limit,setLimit]=useState(8);
  const genres=["All",...new Set(items.flatMap((item)=>item.genres))];
  const countries=["All",...new Set(items.map((item)=>item.country).filter(Boolean) as string[])];
  const languages=["All",...new Set(items.map((item)=>item.language).filter(Boolean) as string[])];
  const years=["All",...new Set(items.map((item)=>String(item.year)))];
  const change=(setter:(value:string)=>void)=>(value:string)=>{setter(value);setLimit(8)};
  const filtered=useMemo(()=>items.filter((item)=>(genre==="All"||item.genres.includes(genre))
    &&(country==="All"||item.country===country)
    &&(language==="All"||item.language===language)
    &&(year==="All"||item.year===Number(year))
    &&(rating==="All"||(item.rating??0)>=Number(rating))
    &&(runtime==="All"||(runtime==="short"?(item.runtimeMinutes??999)<90:runtime==="medium"?(item.runtimeMinutes??999)>=90&&(item.runtimeMinutes??0)<=120:(item.runtimeMinutes??0)>120))
    &&(quality==="All"||item.quality===quality))
    .toSorted((a,b)=>sort==="newest"?b.year-a.year:sort==="rating"?(b.rating??0)-(a.rating??0):sort==="shortest"?(a.runtimeMinutes??0)-(b.runtimeMinutes??0):(a.rank??99)-(b.rank??99)),[items,genre,country,language,year,rating,runtime,quality,sort]);
  return <><div className="catalog-tools"><span><SlidersHorizontal size={16}/> Refine</span><Filter label="Genre" value={genre} options={genres} onChange={change(setGenre)}/><Filter label="Year" value={year} options={years} onChange={change(setYear)}/><Filter label="Country" value={country} options={countries} onChange={change(setCountry)}/><Filter label="Language" value={language} options={languages} onChange={change(setLanguage)}/><Filter label="Rating" value={rating} options={["All","8","7"]} labels={{"8":"8+","7":"7+"}} onChange={change(setRating)}/><Filter label="Runtime" value={runtime} options={["All","short","medium","long"]} labels={{short:"Under 90m",medium:"90–120m",long:"Over 120m"}} onChange={change(setRuntime)}/><Filter label="Quality" value={quality} options={["All","HD","4K"]} onChange={change(setQuality)}/><label className="filter-select"><small>Sort</small><select value={sort} onChange={(event)=>setSort(event.target.value as SortMode)}><option value="popular">Popular</option><option value="newest">Newest</option><option value="rating">Viewer rating</option><option value="shortest">Shortest first</option></select><ChevronDown size={14}/></label></div><section className="catalog-grid explorer-grid">{filtered.slice(0,limit).map((item)=><MediaCard key={item.id} media={item}/>)}</section>{filtered.length===0?<div className="empty-state"><h2>Nothing here yet</h2><p>Try another combination from the licensed catalogue.</p></div>:null}{limit<filtered.length?<div className="load-more"><button className="button button-muted" onClick={()=>setLimit((value)=>value+8)}>Load more</button></div>:null}</>
}

function Filter({label,value,options,labels={},onChange}:{label:string;value:string;options:string[];labels?:Record<string,string>;onChange:(value:string)=>void}){return <label className="filter-select"><small>{label}</small><select value={value} onChange={(event)=>onChange(event.target.value)}>{options.map((option)=><option value={option} key={option}>{labels[option]??option}</option>)}</select><ChevronDown size={14}/></label>}
