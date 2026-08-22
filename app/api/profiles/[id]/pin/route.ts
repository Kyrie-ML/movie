import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { checkProfilePin,setProfilePin } from "@/services/profiles/profiles.service";
const schema=z.object({pin:z.string().regex(/^\d{4,6}$/)});
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>{const user=await requireUser();const id=(await params).id;await assertRateLimit(`pin:${user.userId}:${id}`,5,300);return checkProfilePin(user.userId,id,(await parseJson(request,schema)).pin)})}
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>{const user=await requireUser();return setProfilePin(user.userId,(await params).id,(await parseJson(request,schema)).pin)})}
