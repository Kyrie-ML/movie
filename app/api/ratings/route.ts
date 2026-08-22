import { ContentType, RatingValue } from "@prisma/client";
import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { rateTitle, removeRating } from "@/services/engagement/engagement.service";

const schema = z.object({
  profileId: z.string().cuid(),
  contentType: z.enum([ContentType.MOVIE, ContentType.SERIES, ContentType.EPISODE]),
  contentId: z.string().cuid(),
});

export async function PUT(request: Request) {
  return handleApi(async () => {
    const user = await requireUser();
    const input = await parseJson(request, schema.extend({ value: z.nativeEnum(RatingValue) }));
    return rateTitle(user.userId, input.profileId, input.contentType, input.contentId, input.value);
  });
}

export async function DELETE(request: Request) {
  return handleApi(async () => {
    const user = await requireUser();
    const input = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return removeRating(user.userId, input.profileId, input.contentType, input.contentId);
  });
}
