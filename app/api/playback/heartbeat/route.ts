import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { heartbeat } from "@/services/playback/playback.service";
const schema=z.object({sessionId:z.string().cuid()});
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`heartbeat:${user.userId}`,4,60);return heartbeat(user.userId,(await parseJson(request,schema)).sessionId)})}
