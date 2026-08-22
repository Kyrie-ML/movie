import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { personalizedHome } from "@/services/home/home.service";
const schema=z.object({profileId:z.string().cuid()});
export async function GET(request:Request){return handleApi(async()=>personalizedHome((await requireUser()).userId,schema.parse(Object.fromEntries(new URL(request.url).searchParams)).profileId))}
