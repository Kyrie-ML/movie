import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { revokeAllDevices } from "@/services/devices/devices.service";
export async function POST(){return handleApi(async()=>revokeAllDevices((await requireUser()).userId))}
