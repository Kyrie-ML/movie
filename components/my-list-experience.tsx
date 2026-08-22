"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MediaCard } from "@/components/media-card";
import { titles } from "@/lib/catalog";

export function MyListExperience(){const [ids,setIds]=useState<string[]>([]);useEffect(()=>{const sync=()=>{try{setIds(JSON.parse(localStorage.getItem("skybox-list")??"[]") as string[])}catch{setIds([])}};sync();window.addEventListener("skybox-list-change",sync);return()=>window.removeEventListener("skybox-list-change",sync)},[]);const items=titles.filter((item)=>ids.includes(item.id));return <main><Header/><section className="page-mast compact"><small>PERSONAL LIBRARY</small><h1>My List</h1><p>Your saved stories, ready when you are.</p></section>{items.length?<section className="catalog-grid list-grid">{items.map((item)=><MediaCard key={item.id} media={item}/>)}</section>:<section className="empty-state list-empty"><Bookmark/><h2>Your list is waiting</h2><p>Add movies and series to keep them close.</p><Link href="/movies" className="button button-primary">Explore movies</Link></section>}<Footer/></main>}
