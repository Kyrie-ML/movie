"use client";

import Link from "next/link";
import { Bookmark, Compass, Home, Radio, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";

const links=[[Home,"Home","/"],[Compass,"Discover","/search"],[Radio,"Live","/live"],[Bookmark,"My List","/my-list"],[UserRound,"Profile","/profile"]] as const;

export function AppChrome(){
  const pathname=usePathname();
  const [intro,setIntro]=useState(false);
  const [update,setUpdate]=useState<ServiceWorkerRegistration|null>(null);
  useEffect(()=>{if(!sessionStorage.getItem("skybox-launched")){setIntro(true);sessionStorage.setItem("skybox-launched","1");const timer=window.setTimeout(()=>setIntro(false),650);return()=>window.clearTimeout(timer)}},[]);
  useEffect(()=>{
    if(!("serviceWorker" in navigator))return;
    let refreshed=false;
    const onControllerChange=()=>{if(!refreshed){refreshed=true;window.location.reload()}};
    navigator.serviceWorker.addEventListener("controllerchange",onControllerChange);
    void navigator.serviceWorker.register("/sw.js").then((registration)=>{
      if(registration.waiting)setUpdate(registration);
      registration.addEventListener("updatefound",()=>{
        const worker=registration.installing;
        worker?.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)setUpdate(registration)});
      });
    });
    return()=>navigator.serviceWorker.removeEventListener("controllerchange",onControllerChange);
  },[]);
  const immersive=pathname.startsWith("/watch")||pathname.startsWith("/admin")||pathname.startsWith("/login");
  return <>{intro?<div className="startup" aria-label="SkyBox is starting"><span/><Logo/></div>:null}{update?<div className="update-banner" role="status"><span>A fresh SkyBox update is ready.</span><button onClick={()=>update.waiting?.postMessage({type:"SKIP_WAITING"})}>Reload</button></div>:null}{immersive?null:<nav className="mobile-nav" aria-label="Mobile navigation">{links.map(([Icon,label,href])=><Link href={href} className={pathname===href?"active":""} key={href}><Icon/><span>{label}</span></Link>)}</nav>}</>}
