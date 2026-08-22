"use client";

import Link from "next/link";
import { ArrowLeft, Captions, Expand, Gauge, Pause, PictureInPicture2, Play, RotateCcw, RotateCw, Settings, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Artwork } from "@/components/artwork";
import type { MediaTitle } from "@/types/media";

const source=process.env.NEXT_PUBLIC_SKYBOX_DEMO_HLS;
const rates=[1,1.25,1.5,2];

export function Player({media,live=false}:{media:MediaTitle;live?:boolean}){
  const video=useRef<HTMLVideoElement>(null);
  const shell=useRef<HTMLDivElement>(null);
  const idleTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=useState(false);
  const [captions,setCaptions]=useState(false);
  const [rate,setRate]=useState(1);
  const [time,setTime]=useState(0);
  const [controls,setControls]=useState(true);

  const revealControls=useCallback(()=>{
    setControls(true);
    if(idleTimer.current)clearTimeout(idleTimer.current);
    if(playing)idleTimer.current=setTimeout(()=>setControls(false),2600);
  },[playing]);
  const toggle=useCallback(async()=>{if(!video.current||!source)return;if(video.current.paused){await video.current.play()}else video.current.pause()},[]);
  const seek=useCallback((seconds:number)=>{if(video.current)video.current.currentTime=Math.max(0,video.current.currentTime+seconds)},[]);
  const adjustVolume=useCallback((change:number)=>{if(!video.current)return;video.current.volume=Math.max(0,Math.min(1,video.current.volume+change));if(video.current.volume>0)setMuted(false)},[]);
  const toggleCaptions=useCallback(()=>setCaptions((value)=>!value),[]);
  const cycleRate=()=>{const next=rates[(rates.indexOf(rate)+1)%rates.length];setRate(next);if(video.current)video.current.playbackRate=next};
  const togglePip=async()=>{if(!video.current||!("pictureInPictureEnabled" in document))return;if(document.pictureInPictureElement)await document.exitPictureInPicture();else await video.current.requestPictureInPicture()};

  useEffect(()=>{const handler=(event:KeyboardEvent)=>{if((event.target as HTMLElement).matches("input,textarea,select"))return;if(event.key===" "){event.preventDefault();void toggle()}if(event.key==="ArrowLeft")seek(-10);if(event.key==="ArrowRight")seek(10);if(event.key==="ArrowUp"){event.preventDefault();adjustVolume(.1)}if(event.key==="ArrowDown"){event.preventDefault();adjustVolume(-.1)}if(event.key.toLowerCase()==="m")setMuted((value)=>!value);if(event.key.toLowerCase()==="c")toggleCaptions();if(event.key.toLowerCase()==="f")void shell.current?.requestFullscreen()};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler)},[adjustVolume,seek,toggle,toggleCaptions]);
  useEffect(()=>()=>{if(idleTimer.current)clearTimeout(idleTimer.current)},[]);

  return <div className={`player-shell ${controls?"":"controls-hidden"}`} ref={shell} onMouseMove={revealControls} onClick={revealControls}>{source?<video ref={video} src={source} muted={muted} onPlay={()=>{setPlaying(true);revealControls()}} onPause={()=>{setPlaying(false);setControls(true)}} onTimeUpdate={(event)=>setTime(event.currentTarget.currentTime)} playsInline/>:<div className="player-backdrop"><Artwork visual={media.visual} title={media.title} hero/><div className="player-unavailable"><span>PLAYBACK PROVIDER NOT CONNECTED</span><h2>{media.title}</h2><p>Add a signed HLS playback URL through the SkyBox video provider adapter to stream licensed media.</p><Link href={`/${media.kind === "series" ? "series" : "movie"}/${media.slug}`} className="button button-primary">Back to title</Link></div></div>}<div className="player-top"><Link href={`/${media.kind === "series" ? "series" : "movie"}/${media.slug}`} aria-label="Back"><ArrowLeft/></Link><span>{live?<b className="live-badge">● LIVE</b>:null}<small>NOW PLAYING</small>{media.title}</span></div><div className="player-controls">{!live?<button className="skip-intro" disabled={!source} onClick={()=>{if(video.current)video.current.currentTime=75}}>Skip intro</button>:null}<div className="seek"><i style={{width:`${Math.min(time/72,100)}%`}}/></div><div className="control-row"><button onClick={()=>void toggle()} disabled={!source} aria-label={playing?"Pause":"Play"}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>{live?null:<><button disabled={!source} onClick={()=>seek(-10)} aria-label="Back 10 seconds"><RotateCcw/></button><button disabled={!source} onClick={()=>seek(10)} aria-label="Forward 10 seconds"><RotateCw/></button></>}<button onClick={()=>setMuted((value)=>!value)} aria-label={muted?"Unmute":"Mute"}>{muted?<VolumeX/>:<Volume2/>}</button><span className="player-time">{live?"LIVE":"00:00 / 02:18:00"}</span><button className="push" aria-label="Captions" aria-pressed={captions} onClick={toggleCaptions}><Captions/></button><button aria-label={`Playback speed ${rate}x`} onClick={cycleRate}><span className="speed-label">{rate}×</span></button><button aria-label="Quality"><Gauge/></button><button aria-label="Audio and episode settings"><Settings/></button><button aria-label="Picture in picture" onClick={()=>void togglePip()} disabled={!source}><PictureInPicture2/></button><button onClick={()=>void shell.current?.requestFullscreen()} aria-label="Fullscreen"><Expand/></button></div></div></div>
}
