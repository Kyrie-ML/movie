import { MediaCard } from "@/components/media-card";
import type { MediaTitle } from "@/types/media";

export function TopTen({ items }: { items: MediaTitle[] }) {
  return (
    <section className="rail-section top-ten-section">
      <div className="section-heading"><div><small>WHAT EVERYONE'S WATCHING</small><h2>Top 10 in Kenya Today</h2></div><span className="today-pill">SAT 22</span></div>
      <div className="top-ten-rail">{items.map((media) => <div className="ranked-card" key={media.id}><span className="rank-number">{media.rank}</span><MediaCard media={media} /></div>)}</div>
    </section>
  );
}
