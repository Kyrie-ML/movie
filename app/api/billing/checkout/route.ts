import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { createCheckout } from "@/services/billing/billing.service";
const schema=z.object({planCode:z.string().trim().min(1).max(40)});
export async function POST(request:Request){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`checkout:${user.userId}`,5,3600);return createCheckout(user.userId,(await parseJson(request,schema)).planCode)},{status:201})}
