import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { saveProgress } from "@/services/playback/playback.service";
const schema=z.object({sessionId:z.string().cuid(),positionSeconds:z.number().int().nonnegative(),durationSeconds:z.number().int().positive()}).refine(value=>value.positionSeconds<=value.durationSeconds,{message:"Position cannot exceed duration"});
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`progress:${user.userId}`,6,60);const input=await parseJson(request,schema);return saveProgress(user.userId,input.sessionId,input.positionSeconds,input.durationSeconds)})}
