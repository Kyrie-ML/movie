import { PermissionCode } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { liveAnalytics } from "@/services/analytics/analytics.service";
export async function GET() { return handleApi(async () => { await requirePermission(PermissionCode.ANALYTICS_READ); return liveAnalytics(); }); }
