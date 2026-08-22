import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { getSubscription } from "@/services/billing/billing.service";
export async function GET(){return handleApi(async()=>getSubscription((await requireUser()).userId))}
