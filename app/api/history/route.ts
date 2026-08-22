import { ContentType } from "@prisma/client";
import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { clearHistory,getHistory } from "@/services/library/library.service";
const listSchema=z.object({profileId:z.string().cuid(),cursor:z.string().cuid().optional()});
const deleteSchema=z.object({profileId:z.string().cuid(),type:z.nativeEnum(ContentType).optional(),contentId:z.string().cuid().optional()});
export async function GET(request:Request){return handleApi(async()=>{const input=listSchema.parse(Object.fromEntries(new URL(request.url).searchParams));return getHistory((await requireUser()).userId,input.profileId,input.cursor)})}
export async function DELETE(request:Request){return handleApi(async()=>{const input=deleteSchema.parse(Object.fromEntries(new URL(request.url).searchParams));return clearHistory((await requireUser()).userId,input.profileId,input.type,input.contentId)})}
