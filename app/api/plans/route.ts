import { handleApi } from "@/lib/api/response";
import { listPlans } from "@/services/billing/billing.service";
export async function GET(){return handleApi(listPlans,{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}})}
