import { HomepageModuleType, PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createHomepageModule, listHomepageModules } from "@/services/admin/programming.service";
export const moduleSchema = z.object({ title: z.string().trim().min(1).max(200), type: z.nativeEnum(HomepageModuleType), position: z.number().int().min(0), enabled: z.boolean().default(true), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().optional(), collectionId: z.string().cuid().optional(), config: z.record(z.unknown()).optional() });
export async function GET() { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return listHomepageModules(); }); }
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); const input = await parseJson(request, moduleSchema); return createHomepageModule(admin.adminId, { ...input, enabled: input.enabled ?? true }); }, { status: 201 }); }
