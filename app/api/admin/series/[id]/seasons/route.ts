import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createSeason } from "@/services/admin/series.service";
const schema = z.object({ seasonNumber: z.number().int().min(0).max(1000), title: z.string().max(200).optional(), description: z.string().max(2000).optional(), releaseDate: z.coerce.date().optional() });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); return createSeason(admin.adminId, (await params).id, await parseJson(request, schema)); }, { status: 201 }); }
