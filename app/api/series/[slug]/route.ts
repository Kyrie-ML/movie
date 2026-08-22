import { handleApi } from "@/lib/api/response";
import { getSeries } from "@/services/catalog/catalog.service";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){return handleApi(async()=>getSeries((await params).slug))}
