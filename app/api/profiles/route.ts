import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { createProfile,listProfiles } from "@/services/profiles/profiles.service";
const createSchema=z.object({name:z.string().trim().min(1).max(40),kidsMode:z.boolean().default(false),languageCode:z.string().trim().min(2).max(12).default("en"),maturityLevel:z.number().int().min(0).max(21).default(18)});
export async function GET(){return handleApi(async()=>listProfiles((await requireUser()).userId))}
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`profile:create:${user.userId}`,10,3600);const input=await parseJson(request,createSchema);return createProfile(user.userId,{name:input.name,kidsMode:input.kidsMode??false,languageCode:input.languageCode??"en",maturityLevel:input.maturityLevel??18})},{status:201})}
