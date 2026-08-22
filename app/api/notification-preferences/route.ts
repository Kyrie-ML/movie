import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { getNotificationSettings, updateNotificationSettings } from "@/services/notifications/notifications.service";

const querySchema = z.object({ profileId: z.string().cuid() });
const settingsSchema = querySchema.extend({
  inApp: z.boolean().optional(), email: z.boolean().optional(), push: z.boolean().optional(), sms: z.boolean().optional(),
  newReleases: z.boolean().optional(), liveEvents: z.boolean().optional(), billing: z.boolean().optional(),
});

export async function GET(request: Request) {
  return handleApi(async () => getNotificationSettings(
    (await requireUser()).userId,
    querySchema.parse(Object.fromEntries(new URL(request.url).searchParams)).profileId,
  ));
}

export async function PATCH(request: Request) {
  return handleApi(async () => {
    const user = await requireUser();
    const { profileId, ...settings } = await parseJson(request, settingsSchema);
    return updateNotificationSettings(user.userId, profileId, settings);
  });
}
