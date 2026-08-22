import { PermissionCode } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { markMovieQc } from "@/services/admin/content.service";
export async function POST(_request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>markMovieQc((await requirePermission(PermissionCode.CONTENT_UPDATE)).adminId,(await params).id))}
