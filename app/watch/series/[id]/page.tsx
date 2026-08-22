import { notFound } from "next/navigation";
import { Player } from "@/components/player";
import { titles } from "@/lib/catalog";
export default async function WatchSeries({params}:{params:Promise<{id:string}>}){const {id}=await params;const media=titles.find((item)=>item.id===id);if(!media)notFound();return <Player media={media}/>}
