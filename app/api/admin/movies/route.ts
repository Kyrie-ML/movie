import { z } from "zod";
import { PermissionCode } from "@prisma/client";
import { handleApi,parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { createMovie, listAdminMovies } from "@/services/admin/content.service";
const schema=z.object({title:z.string().trim().min(1).max(200),slug:z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(220),synopsis:z.string().trim().min(10).max(5000),shortSynopsis:z.string().trim().max(300).optional(),releaseYear:z.number().int().min(1880).max(2200),runtimeSeconds:z.number().int().min(60).max(86400),maturityRating:z.string().max(20).optional(),maturityLevel:z.number().int().min(0).max(21),countryCode:z.string().length(2),languageCode:z.string().min(2).max(12),genreSlugs:z.array(z.string()).min(1).max(10)});
export async function POST(request:Request){return handleApi(async()=>{const admin=await requirePermission(PermissionCode.CONTENT_CREATE);await assertRateLimit(`admin:create-movie:${admin.adminId}`,30,3600);return createMovie(admin.adminId,await parseJson(request,schema))},{status:201})}
export async function GET(request:Request){return handleApi(async()=>{await requirePermission(PermissionCode.CONTENT_READ);return listAdminMovies(new URL(request.url).searchParams.get("cursor")??undefined)})}
