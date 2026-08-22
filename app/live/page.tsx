import Link from "next/link";
import { Clock3, Play } from "lucide-react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

const schedule=["18:00  Movie News","18:30  Night Action","20:15  Premiere: The Last Horizon","22:00  Late Cinema"];
export default function LivePage(){return <main><Header/><section className="live-mast"><div><span className="live-badge">● LIVE</span><small>SKYBOX PREMIERE CHANNEL</small><h1>Worlds unfolding<br/>right now.</h1><p>Watch premieres, live sport, concerts and community stories as they happen.</p><Link href="/watch/live/movie-central" className="button button-primary"><Play fill="currentColor"/>Watch live</Link></div></section><section className="program-guide"><div className="guide-heading"><div><small>NOW & NEXT</small><h2>Tonight on Movie Central</h2></div><span><Clock3 size={15}/> Nairobi time</span></div>{schedule.map((item,index)=>{const [time,...rest]=item.split(" ");return <div className={index===2?"program active":"program"} key={item}><time>{time}</time><span>{rest.join(" ")}</span>{index===2?<b>LIVE NOW</b>:null}</div>})}</section><Footer/></main>}
