import { PermissionCode } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { getAdminUpload } from "@/services/admin/content.service";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return getAdminUpload((await params).id); }); }
