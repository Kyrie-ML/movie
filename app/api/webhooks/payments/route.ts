import { handleApi } from "@/lib/api/response";
import { processStripeWebhook } from "@/services/billing/billing.service";
export async function POST(request:Request){const body=await request.text();return handleApi(async()=>processStripeWebhook(body,request.headers.get("stripe-signature")))}
