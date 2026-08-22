import { PermissionCode } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { contentHealth } from "@/services/jobs/maintenance.service";

export async function GET() {
  return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return contentHealth(); });
}
