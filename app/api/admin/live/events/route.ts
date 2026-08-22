import { ContentStatus, PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createLiveEvent } from "@/services/admin/live.service";
const schema = z.object({ title: z.string().trim().min(1).max(200), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(2000).optional(), startsAt: z.coerce.date(), endsAt: z.coerce.date().optional(), status: z.nativeEnum(ContentStatus).default(ContentStatus.DRAFT) });
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.LIVE_MANAGE); const input = await parseJson(request, schema); return createLiveEvent(admin.adminId, { ...input, status: input.status ?? ContentStatus.DRAFT }); }, { status: 201 }); }
