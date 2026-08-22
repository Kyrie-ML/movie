import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { endPlayback } from "@/services/playback/playback.service";
const schema=z.object({sessionId:z.string().cuid()});
export async function POST(request:Request){return handleApi(async()=>endPlayback((await requireUser()).userId,(await parseJson(request,schema)).sessionId))}
