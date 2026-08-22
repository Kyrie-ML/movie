import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { revokeDevice } from "@/services/devices/devices.service";
export async function DELETE(_request:Request,{params}:{params:Promise<{id:string}>}){return handleApi(async()=>revokeDevice((await requireUser()).userId,(await params).id))}
