import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { listDevices,registerDevice } from "@/services/devices/devices.service";
const schema=z.object({fingerprint:z.string().trim().min(16).max(200),name:z.string().trim().min(1).max(100),platform:z.string().trim().max(80).optional(),city:z.string().trim().max(100).optional(),countryCode:z.string().length(2).optional()});
export async function GET(){return handleApi(async()=>listDevices((await requireUser()).userId))}
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`device:${user.userId}`,10,3600);return registerDevice(user.userId,await parseJson(request,schema))},{status:201})}
