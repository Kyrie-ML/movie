import { ContentType } from "@prisma/client";
import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { addWatchlist,getWatchlist } from "@/services/library/library.service";
const profileSchema=z.object({profileId:z.string().cuid()});
const createSchema=profileSchema.extend({contentType:z.enum([ContentType.MOVIE,ContentType.SERIES,ContentType.EPISODE]),contentId:z.string().cuid()});
export async function GET(request:Request){return handleApi(async()=>getWatchlist((await requireUser()).userId,profileSchema.parse(Object.fromEntries(new URL(request.url).searchParams)).profileId))}
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();const input=await parseJson(request,createSchema);return addWatchlist(user.userId,input.profileId,input.contentType,input.contentId)},{status:201})}
