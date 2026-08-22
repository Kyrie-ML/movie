import "server-only";
import { db } from "@/lib/db";
export function listChannels(){return db.liveChannel.findMany({where:{enabled:true},select:{id:true,name:true,slug:true,description:true,logoUrl:true,playback:{select:{status:true}},programs:{where:{endsAt:{gt:new Date()}},take:2,orderBy:{startsAt:"asc"},select:{id:true,title:true,description:true,startsAt:true,endsAt:true}}},orderBy:{name:"asc"}})}
export function getGuide(from:Date,to:Date){return db.liveChannel.findMany({where:{enabled:true},select:{id:true,name:true,slug:true,programs:{where:{startsAt:{lt:to},endsAt:{gt:from}},orderBy:{startsAt:"asc"}}},orderBy:{name:"asc"}})}
