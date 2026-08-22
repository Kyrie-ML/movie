import { ContentType } from "@prisma/client";
import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { removeWatchlist } from "@/services/library/library.service";
const schema=z.object({profileId:z.string().cuid(),type:z.nativeEnum(ContentType)});
export async function DELETE(request:Request,{params}:{params:Promise<{contentId:string}>}){return handleApi(async()=>{const input=schema.parse(Object.fromEntries(new URL(request.url).searchParams));return removeWatchlist((await requireUser()).userId,input.profileId,input.type,(await params).contentId)})}
