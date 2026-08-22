import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { getGuide } from "@/services/live/live.service";
const schema=z.object({from:z.coerce.date().default(()=>new Date()),to:z.coerce.date().optional()});
export async function GET(request:Request){return handleApi(async()=>{const input=schema.parse(Object.fromEntries(new URL(request.url).searchParams));return getGuide(input.from,input.to??new Date(input.from.getTime()+24*60*60*1000))})}
