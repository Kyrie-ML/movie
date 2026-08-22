import { handleApi } from "@/lib/api/response";
import { listChannels } from "@/services/live/live.service";
export async function GET(){return handleApi(listChannels,{headers:{"Cache-Control":"public, s-maxage=30, stale-while-revalidate=60"}})}
