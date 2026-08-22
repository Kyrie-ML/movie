import { ContentStatus, PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { updateLiveEvent } from "@/services/admin/live.service";
const schema = z.object({ title: z.string().trim().min(1).max(200).optional(), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(), description: z.string().max(2000).nullable().optional(), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().nullable().optional(), status: z.nativeEnum(ContentStatus).optional() }).refine((value) => Object.keys(value).length > 0);
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.LIVE_MANAGE); return updateLiveEvent(admin.adminId, (await params).id, await parseJson(request, schema)); }); }
