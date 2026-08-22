import { PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { adminSearch } from "@/services/admin/live.service";
const schema = z.object({ q: z.string().trim().min(2).max(100) });
export async function GET(request: Request) { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return adminSearch(schema.parse(Object.fromEntries(new URL(request.url).searchParams)).q); }); }
