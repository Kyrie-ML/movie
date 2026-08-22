import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { listMovies } from "@/services/catalog/catalog.service";
const schema=z.object({cursor:z.string().cuid().optional(),limit:z.coerce.number().int().min(1).max(50).default(24),genre:z.string().max(80).optional(),country:z.string().length(2).optional(),language:z.string().max(12).optional(),year:z.coerce.number().int().min(1880).max(2200).optional()});
export async function GET(request:Request){return handleApi(async()=>listMovies(schema.parse(Object.fromEntries(new URL(request.url).searchParams))))}
