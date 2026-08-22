import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { markNotificationRead } from "@/services/notifications/notifications.service";

const bodySchema = z.object({ profileId: z.string().cuid() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => markNotificationRead(
    (await requireUser()).userId,
    (await parseJson(request, bodySchema)).profileId,
    (await params).id,
  ));
}
