import { PermissionCode } from "@prisma/client";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { deleteHomepageModule, updateHomepageModule } from "@/services/admin/programming.service";
import { moduleSchema } from "@/app/api/admin/homepage/route";
const updateSchema = moduleSchema.partial().refine((value) => Object.keys(value).length > 0);
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); return updateHomepageModule(admin.adminId, (await params).id, await parseJson(request, updateSchema)); }); }
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_ARCHIVE); return deleteHomepageModule(admin.adminId, (await params).id); }); }
