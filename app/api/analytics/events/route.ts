import { ContentType } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { getActor } from "@/lib/auth/context";
import { assertRateLimit, requestFingerprint } from "@/lib/security/rate-limit";
import { recordEvent } from "@/services/analytics/analytics.service";

const schema = z.object({
  profileId: z.string().cuid().optional(), sessionId: z.string().max(128).optional(),
  type: z.enum(["HOME_VIEW", "CONTENT_IMPRESSION", "CONTENT_OPENED", "PLAY_STARTED", "PLAY_PAUSED", "PLAY_COMPLETED", "SEARCH", "WATCHLIST_ADD", "WATCHLIST_REMOVE", "LIKE", "DISLIKE", "SUBSCRIPTION_STARTED"]),
  contentType: z.nativeEnum(ContentType).optional(), contentId: z.string().cuid().optional(),
  countryCode: z.string().length(2).transform((value) => value.toUpperCase()).optional(),
  properties: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
});

export async function POST(request: Request) {
  return handleApi(async () => {
    await assertRateLimit(requestFingerprint(request, "analytics"), 120, 60);
    const actor = await getActor();
    return recordEvent({ ...(await parseJson(request, schema)), userId: actor?.userId ?? null });
  }, { status: 202 });
}
