import { ContentStatus } from "@prisma/client";
import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handleApi(async () => {
    const now = new Date();
    const collection = await db.collection.findFirst({
      where: { slug: (await params).slug, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }] },
      select: { id: true, name: true, slug: true, description: true, type: true, items: { orderBy: { position: "asc" }, take: 100 } },
    });
    if (!collection) throw new ApiError("CONTENT_NOT_FOUND", "That collection could not be found.", 404);
    const movieIds = collection.items.filter((item) => item.contentType === "MOVIE").map((item) => item.contentId);
    const seriesIds = collection.items.filter((item) => item.contentType === "SERIES").map((item) => item.contentId);
    const [movies, series] = await Promise.all([
      db.movie.findMany({ where: { id: { in: movieIds }, status: ContentStatus.PUBLISHED, deletedAt: null }, select: { id: true, title: true, slug: true, shortSynopsis: true, maturityRating: true, posterAsset: { select: { publicUrl: true } } } }),
      db.series.findMany({ where: { id: { in: seriesIds }, status: ContentStatus.PUBLISHED, deletedAt: null }, select: { id: true, title: true, slug: true, shortSynopsis: true, maturityRating: true, posterAsset: { select: { publicUrl: true } } } }),
    ]);
    type CollectionContent = { id: string; title: string; slug: string; shortSynopsis: string | null; maturityRating: string | null; posterAsset: { publicUrl: string | null } | null; contentType: "MOVIE" | "SERIES" };
    const byId = new Map<string, CollectionContent>();
    for (const item of movies) byId.set(item.id, { ...item, contentType: "MOVIE" });
    for (const item of series) byId.set(item.id, { ...item, contentType: "SERIES" });
    return { ...collection, items: collection.items.flatMap((item) => { const content = byId.get(item.contentId); return content ? [{ position: item.position, ...content }] : []; }) };
  });
}
