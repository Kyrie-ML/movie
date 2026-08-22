import { z } from "zod";
import { PermissionCode } from "@prisma/client";
import { handleApi,parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { createVideoUpload } from "@/services/admin/content.service";
const schema=z.object({contentType:z.enum(["MOVIE","EPISODE"]),contentId:z.string().cuid(),filename:z.string().trim().min(1).max(255),fileSize:z.number().int().positive().max(100*1024*1024*1024)});
export async function POST(request:Request){return handleApi(async()=>{const admin=await requirePermission(PermissionCode.CONTENT_UPDATE);await assertRateLimit(`admin:upload:${admin.adminId}`,20,3600);const input=await parseJson(request,schema);return createVideoUpload(admin.adminId,{...input,corsOrigin:process.env.APP_URL??new URL(request.url).origin})},{status:201})}
