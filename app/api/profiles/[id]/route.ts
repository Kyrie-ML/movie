import { z } from "zod";
import { handleApi,parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { deleteProfile,updateProfile } from "@/services/profiles/profiles.service";
const updateSchema=z.object({name:z.string().trim().min(1).max(40).optional(),kidsMode:z.boolean().optional(),languageCode:z.string().trim().min(2).max(12).optional(),maturityLevel:z.number().int().min(0).max(21).optional()}).refine(value=>Object.keys(value).length>0);
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>updateProfile((await requireUser()).userId,(await params).id,await parseJson(request,updateSchema)))}
export async function DELETE(_request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>deleteProfile((await requireUser()).userId,(await params).id))}
