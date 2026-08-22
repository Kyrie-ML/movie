import Link from "next/link";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { Logo } from "@/components/logo";

export function Footer() {
  return <footer className="site-footer"><div><Logo /><p>Your screen. Your stories. Your world.</p></div><div className="footer-links"><Link href="/">Help centre</Link><Link href="/">Terms</Link><Link href="/">Privacy</Link><Link href="/">Content rights</Link></div><div className="socials"><Instagram /><Youtube /><Facebook /></div><small>© 2026 SkyBox Entertainment. Demo catalogue uses fictional titles.</small></footer>;
}
