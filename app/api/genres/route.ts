import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";
export async function GET(){return handleApi(async()=>db.genre.findMany({select:{id:true,name:true,slug:true},orderBy:{name:"asc"}}),{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}})}
