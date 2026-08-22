import { ContentStatus } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => {
    const event = await db.liveEvent.findFirst({
      where: { id: (await params).id, status: { in: [ContentStatus.SCHEDULED, ContentStatus.PUBLISHED] } },
      select: { id: true, title: true, slug: true, description: true, startsAt: true, endsAt: true, status: true },
    });
    if (!event) throw new ApiError("CONTENT_NOT_FOUND", "That live event could not be found.", 404);
    return event;
  });
}
