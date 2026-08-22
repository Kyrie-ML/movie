import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { assertRateLimit,requestFingerprint } from "@/lib/security/rate-limit";
import { searchCatalogue } from "@/services/search/search.service";
const schema=z.object({q:z.string().trim().min(2).max(120),limit:z.coerce.number().int().min(1).max(30).default(20)});
export async function GET(request:Request){return handleApi(async()=>{await assertRateLimit(requestFingerprint(request,"search"),60,60);const input=schema.parse(Object.fromEntries(new URL(request.url).searchParams));return searchCatalogue(input.q,input.limit)})}
