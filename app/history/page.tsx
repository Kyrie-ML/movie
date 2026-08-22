import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MediaCard } from "@/components/media-card";
import { titles } from "@/lib/catalog";

export default function HistoryPage() {
  const watched = [titles[10], titles[11], titles[2], titles[6], titles[1]];
  return <main><Header/><section className="page-mast compact-mast"><small>JOHN&apos;S ACTIVITY</small><h1>Watch History</h1><p>Return to recent stories or clear individual titles from your account settings.</p></section><section className="catalog-grid history-grid">{watched.map((item)=><MediaCard media={item} key={item.id}/>)}</section><Footer/></main>;
}
