import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { cancelSubscription } from "@/services/billing/billing.service";
export async function POST(){return handleApi(async()=>{const user=await requireUser();await assertRateLimit(`billing:cancel:${user.userId}`,3,3600);return cancelSubscription(user.userId)})}
