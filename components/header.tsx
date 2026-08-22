"use client";

import Link from "next/link";
import { Bell, ChevronDown, Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";

const links = [
  ["Home", "/"], ["Movies", "/movies"], ["Series", "/series"], ["Live", "/live"], ["New & Popular", "/new"], ["My List", "/my-list"]
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <Logo />
      <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
        {links.map(([label, href]) => <Link className={pathname === href ? "active" : ""} href={href} key={href} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link className="icon-button" href="/search" aria-label="Search"><Search size={20} /></Link>
        <button className="icon-button desktop-only" aria-label="Notifications"><Bell size={20} /><span className="notification-dot" /></button>
        <Link className="avatar-link" href="/profiles" aria-label="Switch or manage profile"><span className="avatar">J</span><ChevronDown size={14} /></Link>
        <button className="icon-button menu-button" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}
