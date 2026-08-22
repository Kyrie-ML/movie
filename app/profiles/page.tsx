import Link from "next/link";
import { Pencil, Plus, Settings } from "lucide-react";
import { Logo } from "@/components/logo";

const profiles = [
  { name: "John", initial: "J", tone: "#cb7665", href: "/" },
  { name: "Mary", initial: "M", tone: "#6b91ab", href: "/" },
  { name: "Kids", initial: "K", tone: "#b69a5d", href: "/" },
];

export default function ProfilesPage() {
  return <main className="profiles-page"><Logo/><section><small>WHO&apos;S WATCHING?</small><h1>Choose a profile</h1><div className="profile-choices">{profiles.map((profile)=><Link href={profile.href} key={profile.name}><span style={{background:profile.tone}}>{profile.initial}<i><Pencil/></i></span><b>{profile.name}</b></Link>)}<button type="button"><span className="add-profile"><Plus/></span><b>Add profile</b></button></div><Link className="button button-secondary manage-profiles" href="/profile"><Settings/> Manage profiles</Link></section></main>;
}
