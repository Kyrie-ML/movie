import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { similarMovies } from "@/services/recommendations/recommendation.service";
const schema=z.object({limit:z.coerce.number().int().min(1).max(30).default(12)});
export async function GET(request:Request,{params}:{params:Promise<{contentId:string}>}){return handleApi(async()=>similarMovies((await params).contentId,schema.parse(Object.fromEntries(new URL(request.url).searchParams)).limit))}
