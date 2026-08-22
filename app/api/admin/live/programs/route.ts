import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createLiveProgram } from "@/services/admin/live.service";
const schema = z.object({ channelId: z.string().cuid(), title: z.string().trim().min(1).max(200), description: z.string().max(2000).optional(), startsAt: z.coerce.date(), endsAt: z.coerce.date(), maturityLevel: z.number().int().min(0).max(21).default(18) });
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.LIVE_MANAGE); const input = await parseJson(request, schema); return createLiveProgram(admin.adminId, { ...input, maturityLevel: input.maturityLevel ?? 18 }); }, { status: 201 }); }
