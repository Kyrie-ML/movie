import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

const channels = [
  { name: "MOVIE CENTRAL", show: "The Great Escape", time: "19:30 – 21:15", className: "live-cinema" },
  { name: "SKY SPORTS", show: "Nairobi City v Mombasa FC", time: "82'  ·  Live", className: "live-sport" },
  { name: "SOUNDSTAGE", show: "Asha K. — Live in Zanzibar", time: "Started 24m ago", className: "live-music" }
];

export function LiveNow() {
  return (
    <section className="rail-section live-section">
      <div className="section-heading"><div><small>HAPPENING NOW</small><h2>Live on SkyBox <span className="live-dot" /></h2></div><Link href="/live" className="text-link">View schedule <ArrowRight size={16} /></Link></div>
      <div className="live-grid">{channels.map((channel) => <Link href="/watch/live/movie-central" className={`live-card ${channel.className}`} key={channel.name}><span className="live-badge">● LIVE</span><span className="channel-logo">{channel.name}</span><span className="live-play"><Play fill="currentColor" /></span><div><strong>{channel.show}</strong><small>{channel.time}</small></div></Link>)}</div>
    </section>
  );
}
