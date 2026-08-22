import { handleApi } from "@/lib/api/response";
import { processVideoWebhook } from "@/services/webhooks/video-webhook.service";
export async function POST(request:Request){const body=await request.text();return handleApi(async()=>processVideoWebhook(body,request.headers.get("mux-signature")??request.headers.get("x-skybox-signature")))}
