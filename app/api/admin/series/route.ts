import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createSeries, listAdminSeries } from "@/services/admin/series.service";
const schema = z.object({ title: z.string().trim().min(1).max(200), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(220), synopsis: z.string().trim().min(10).max(5000), shortSynopsis: z.string().trim().max(300).optional(), releaseYear: z.number().int().min(1880).max(2200), maturityRating: z.string().max(20).optional(), maturityLevel: z.number().int().min(0).max(21), genreSlugs: z.array(z.string()).min(1).max(10) });
export async function GET(request: Request) { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return listAdminSeries(new URL(request.url).searchParams.get("cursor") ?? undefined); }); }
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_CREATE); return createSeries(admin.adminId, await parseJson(request, schema)); }, { status: 201 }); }
