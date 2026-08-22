import "server-only";
import { ContentStatus, Prisma, VideoStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";

export interface CreateSeriesInput { title: string; slug: string; synopsis: string; shortSynopsis?: string; releaseYear: number; maturityRating?: string; maturityLevel: number; genreSlugs: string[] }

export async function createSeries(adminId: string, input: CreateSeriesInput) {
  return db.$transaction(async (tx) => {
    const series = await tx.series.create({ data: { title: input.title, slug: input.slug, synopsis: input.synopsis, shortSynopsis: input.shortSynopsis, releaseYear: input.releaseYear, maturityRating: input.maturityRating, maturityLevel: input.maturityLevel, genres: { create: input.genreSlugs.map((slug) => ({ genre: { connect: { slug } } })) } } });
    await tx.auditLog.create({ data: { actorId: adminId, action: "SERIES_CREATED", resourceType: "Series", resourceId: series.id, newValue: input as unknown as Prisma.InputJsonObject } });
    return series;
  });
}

export async function listAdminSeries(cursor?: string) {
  const items = await db.series.findMany({ orderBy: { updatedAt: "desc" }, take: 51, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}), select: { id: true, title: true, slug: true, releaseYear: true, status: true, publishedAt: true, updatedAt: true, _count: { select: { seasons: true } } } });
  const hasMore = items.length > 50; if (hasMore) items.pop();
  return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
}

export async function getAdminSeries(seriesId: string) {
  const series = await db.series.findUnique({ where: { id: seriesId }, include: { genres: { include: { genre: true } }, rights: { include: { territories: { include: { country: true } } } }, seasons: { orderBy: { seasonNumber: "asc" }, include: { episodes: { orderBy: { episodeNumber: "asc" }, include: { videoAsset: true } } } } } });
  if (!series) throw new ApiError("CONTENT_NOT_FOUND", "That series could not be found.", 404);
  return series;
}

export async function updateSeries(adminId: string, seriesId: string, input: { title?: string; synopsis?: string; shortSynopsis?: string | null; releaseYear?: number; maturityRating?: string | null; maturityLevel?: number; featured?: boolean; trendingOverride?: boolean }) {
  const before = await db.series.findUnique({ where: { id: seriesId } });
  if (!before) throw new ApiError("CONTENT_NOT_FOUND", "That series could not be found.", 404);
  const series = await db.series.update({ where: { id: seriesId }, data: input });
  await db.auditLog.create({ data: { actorId: adminId, action: "SERIES_UPDATED", resourceType: "Series", resourceId: seriesId } });
  return series;
}

export async function publishSeries(adminId: string, seriesId: string, scheduleAt?: Date) {
  const series = await getAdminSeries(seriesId);
  const episodes = series.seasons.flatMap((season) => season.episodes);
  const problems = [!series.qcPassedAt ? "QC has not passed" : null, !series.posterAssetId ? "Poster is missing" : null, !series.backdropAssetId ? "Backdrop is missing" : null, episodes.length === 0 ? "At least one episode is required" : null, episodes.some((episode) => !episode.qcPassedAt || episode.videoAsset?.status !== VideoStatus.READY) ? "Every episode must pass QC with a ready video" : null, !series.rights.some((right) => right.territories.some((territory) => territory.allowed)) ? "Territory rights are missing" : null].filter(Boolean);
  if (problems.length) throw new ApiError("CONFLICT", "This series is not ready to publish.", 409, { problems });
  const status = scheduleAt && scheduleAt > new Date() ? ContentStatus.SCHEDULED : ContentStatus.PUBLISHED;
  const updated = await db.series.update({ where: { id: seriesId }, data: { status, publishedAt: scheduleAt ?? new Date() } });
  await db.auditLog.create({ data: { actorId: adminId, action: status === ContentStatus.PUBLISHED ? "SERIES_PUBLISHED" : "SERIES_SCHEDULED", resourceType: "Series", resourceId: seriesId } });
  return updated;
}

export async function createSeason(adminId: string, seriesId: string, input: { seasonNumber: number; title?: string; description?: string; releaseDate?: Date }) {
  const season = await db.season.create({ data: { seriesId, ...input } });
  await db.auditLog.create({ data: { actorId: adminId, action: "SEASON_CREATED", resourceType: "Season", resourceId: season.id } });
  return season;
}

export async function createEpisodes(adminId: string, seasonId: string, episodes: Array<{ episodeNumber: number; title: string; synopsis: string; runtimeSeconds: number; releaseDate?: Date }>) {
  const season = await db.season.findUnique({ where: { id: seasonId }, select: { id: true } });
  if (!season) throw new ApiError("CONTENT_NOT_FOUND", "That season could not be found.", 404);
  const created = await db.$transaction(episodes.map((episode) => db.episode.create({ data: { seasonId, ...episode } })));
  await db.auditLog.create({ data: { actorId: adminId, action: "EPISODES_CREATED", resourceType: "Season", resourceId: seasonId, newValue: { count: created.length } } });
  return created;
}
