import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { listNotifications } from "@/services/notifications/notifications.service";

const schema = z.object({ profileId: z.string().cuid(), cursor: z.string().cuid().optional() });

export async function GET(request: Request) {
  return handleApi(async () => {
    const query = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return listNotifications((await requireUser()).userId, query.profileId, query.cursor);
  });
}
