import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { exportAccountData } from "@/services/account/account.service";

export async function GET() {
  return handleApi(async () => ({ exportedAt: new Date().toISOString(), account: await exportAccountData((await requireUser()).userId) }));
}
