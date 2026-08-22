import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { db } from "@/lib/db";
import { requireOwnedProfile } from "@/services/profiles/profiles.service";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>{const user=await requireUser();const profileId=(await params).id;await requireOwnedProfile(user.userId,profileId);const items=await db.watchProgress.findMany({where:{profileId,completed:false,progressPercent:{gt:1}},orderBy:{lastWatchedAt:"desc"},take:30});return items.map(item=>({...item,remainingSeconds:Math.max(0,item.durationSeconds-item.positionSeconds)}))})}
