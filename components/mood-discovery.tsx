import Link from "next/link";
import { ArrowUpRight, Flame, Heart, Laugh, MoonStar, Sparkles, UsersRound, Zap } from "lucide-react";

const moods=[[Laugh,"Make me laugh","Comedy"],[Zap,"Action tonight","Action"],[MoonStar,"Something scary","Mystery"],[UsersRound,"Family night","Family"],[Heart,"Something romantic","Romance"],[Sparkles,"African stories","Drama"],[Flame,"Short & good","Documentary"]] as const;
export function MoodDiscovery(){return <section className="mood-section"><div className="section-heading"><div><small>DISCOVER DIFFERENTLY</small><h2>What are you in the mood for?</h2></div></div><div className="mood-grid">{moods.map(([Icon,label,query])=><Link href={`/search?q=${encodeURIComponent(query)}`} key={label}><Icon/><span>{label}</span><ArrowUpRight/></Link>)}</div></section>}
