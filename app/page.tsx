import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { LiveNow } from "@/components/live-now";
import { MediaRail } from "@/components/media-rail";
import { MoodDiscovery } from "@/components/mood-discovery";
import { TopTen } from "@/components/top-ten";
import { continueWatching, featured, titles, topTen } from "@/lib/catalog";

export default function HomePage() {
  return <main><Header /><Hero media={featured} /><div className="browse-content"><MediaRail title="Continue Watching" items={continueWatching} wide /><TopTen items={topTen.slice(0, 6)} /><MoodDiscovery/><MediaRail eyebrow="CURATED FOR JOHN" title="Because You Watched Monsoon City" items={[titles[7], titles[9], titles[1], titles[5], titles[10], titles[6]]} /><MediaRail eyebrow="FRESH STORIES" title="New on SkyBox" items={[titles[3], titles[6], titles[0], titles[8], titles[4], titles[2]]} /><LiveNow /><div className="collection-banner"><div><small>SKYBOX COLLECTION</small><h2>Stories from<br />the <em>continent</em></h2><p>Bold voices. New perspectives. Unforgettable African cinema.</p><button className="button button-primary">Explore the collection</button></div><div className="poster-wall">{[titles[3],titles[7],titles[6]].map((title) => <div className={`mini-poster art-${title.visual}`} key={title.id}><span>{title.title}</span></div>)}</div></div></div><Footer /></main>;
}
