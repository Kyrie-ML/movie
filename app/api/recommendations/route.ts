import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { recommendationsForProfile } from "@/services/recommendations/recommendation.service";
const schema=z.object({profileId:z.string().cuid(),limit:z.coerce.number().int().min(1).max(50).default(20)});
export async function GET(request:Request){return handleApi(async()=>{const input=schema.parse(Object.fromEntries(new URL(request.url).searchParams));return recommendationsForProfile((await requireUser()).userId,input.profileId,input.limit)})}
