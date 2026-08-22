import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createEpisodes } from "@/services/admin/series.service";
const episode = z.object({ episodeNumber: z.number().int().min(1).max(10000), title: z.string().trim().min(1).max(200), synopsis: z.string().trim().min(10).max(5000), runtimeSeconds: z.number().int().min(30).max(86400), releaseDate: z.coerce.date().optional() });
const schema = z.object({ episodes: z.array(episode).min(1).max(100) });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); return createEpisodes(admin.adminId, (await params).id, (await parseJson(request, schema)).episodes); }, { status: 201 }); }
