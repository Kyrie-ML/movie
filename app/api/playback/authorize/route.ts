import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { authorizePlayback } from "@/services/playback/playback.service";
const schema=z.object({assetId:z.string().cuid(),profileId:z.string().cuid(),deviceId:z.string().cuid()});
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`playback:authorize:${user.userId}`,20,60);const input=await parseJson(request,schema);const countryCode=(request.headers.get("x-vercel-ip-country")||request.headers.get("cf-ipcountry")||process.env.DEFAULT_COUNTRY_CODE||"KE").toUpperCase();return authorizePlayback(user.userId,{...input,countryCode})})}
