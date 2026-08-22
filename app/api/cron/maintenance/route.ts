import { timingSafeEqual } from "node:crypto";
import { handleApi } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { runMaintenance } from "@/services/jobs/maintenance.service";

function secureEqual(left: string, right: string) {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  return handleApi(async () => {
    const secret = process.env.CRON_SECRET;
    const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
    if (!secret || !secureEqual(secret, supplied)) throw new ApiError("FORBIDDEN", "Access denied.", 403);
    return runMaintenance();
  });
}
