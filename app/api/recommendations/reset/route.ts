import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { resetRecommendations } from "@/services/engagement/engagement.service";

const querySchema = z.object({ profileId: z.string().cuid() });

export async function DELETE(request: Request) {
  return handleApi(async () => resetRecommendations(
    (await requireUser()).userId,
    querySchema.parse(Object.fromEntries(new URL(request.url).searchParams)).profileId,
  ));
}
