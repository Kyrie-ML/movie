import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { billingHistory } from "@/services/billing/billing.service";
export async function GET(){return handleApi(async()=>billingHistory((await requireUser()).userId))}
