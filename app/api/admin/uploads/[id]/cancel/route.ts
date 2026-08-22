import { PermissionCode } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { cancelAdminUpload } from "@/services/admin/content.service";
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); return cancelAdminUpload(admin.adminId, (await params).id); }); }
