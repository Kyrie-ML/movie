import { ContentType, PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { contentAnalytics } from "@/services/analytics/analytics.service";
const schema = z.object({ contentType: z.nativeEnum(ContentType).optional(), contentId: z.string().cuid().optional() });
export async function GET(request: Request) { return handleApi(async () => { await requirePermission(PermissionCode.ANALYTICS_READ); const query = schema.parse(Object.fromEntries(new URL(request.url).searchParams)); return contentAnalytics(query.contentType, query.contentId); }); }
