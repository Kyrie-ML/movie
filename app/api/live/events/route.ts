import { ContentStatus } from "@prisma/client";
import { z } from "zod";
import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";

const schema = z.object({ cursor: z.string().cuid().optional(), limit: z.coerce.number().int().min(1).max(50).default(24) });

export async function GET(request: Request) {
  return handleApi(async () => {
    const query = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const items = await db.liveEvent.findMany({
      where: { status: { in: [ContentStatus.SCHEDULED, ContentStatus.PUBLISHED] } },
      orderBy: { startsAt: "asc" }, take: query.limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      select: { id: true, title: true, slug: true, description: true, startsAt: true, endsAt: true, status: true },
    });
    const hasMore = items.length > query.limit;
    if (hasMore) items.pop();
    return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
  });
}
