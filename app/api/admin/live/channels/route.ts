import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createLiveChannel } from "@/services/admin/live.service";
const schema = z.object({ name: z.string().trim().min(1).max(200), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(2000).optional(), logoUrl: z.string().url().optional(), enabled: z.boolean().default(true) });
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.LIVE_MANAGE); const input = await parseJson(request, schema); return createLiveChannel(admin.adminId, { ...input, enabled: input.enabled ?? true }); }, { status: 201 }); }
