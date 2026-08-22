import { CollectionType, ContentType, PermissionCode } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requirePermission } from "@/lib/auth/permissions";
import { createCollection, listCollections } from "@/services/admin/programming.service";
const item = z.object({ contentType: z.nativeEnum(ContentType), contentId: z.string().cuid(), position: z.number().int().min(0) });
export const collectionSchema = z.object({ name: z.string().trim().min(1).max(200), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(2000).optional(), type: z.nativeEnum(CollectionType), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().optional(), items: z.array(item).max(200).default([]) });
export async function GET() { return handleApi(async () => { await requirePermission(PermissionCode.CONTENT_READ); return listCollections(); }); }
export async function POST(request: Request) { return handleApi(async () => { const admin = await requirePermission(PermissionCode.CONTENT_UPDATE); const input = await parseJson(request, collectionSchema); return createCollection(admin.adminId, { ...input, items: input.items ?? [] }); }, { status: 201 }); }
