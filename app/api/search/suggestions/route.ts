import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { assertRateLimit,requestFingerprint } from "@/lib/security/rate-limit";
import { searchSuggestions } from "@/services/search/search.service";
const schema=z.object({q:z.string().trim().min(2).max(80)});
export async function GET(request:Request){return handleApi(async()=>{await assertRateLimit(requestFingerprint(request,"suggest"),90,60);return searchSuggestions(schema.parse(Object.fromEntries(new URL(request.url).searchParams)).q)})}
