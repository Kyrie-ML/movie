import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { getAdminSeries, updateSeries } from "@/services/admin/series.service";
const schema = z.object({ title: z.string().trim().min(1).max(200).optional(), synopsis: z.string().trim().min(10).max(5000).optional(), shortSynopsis: z.string().trim().max(300).nullable().optional(), releaseYear: z.number().int().min(1880).max(2200).optional(), maturityRating: z.string().max(20).nullable().optional(), maturityLevel: z.number().int().min(0).max(21).optional(), featured: z.boolean().optional(), trendingOverride: z.boolean().optional() }).refine((value) => Object.keys(value).length > 0);
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return getAdminSeries((await params).id); }); }
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); return updateSeries(admin.adminId, (await params).id, await parseJson(request, schema)); }); }
