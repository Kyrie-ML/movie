import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { publishMovie } from "@/services/admin/content.service";
const schema=z.object({scheduleAt:z.coerce.date().optional()});
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>{const admin=await requirePermission(PermissionCode.CONTENT_PUBLISH);return publishMovie(admin.adminId,(await params).id,(await parseJson(request,schema)).scheduleAt)})}
