import "server-only";
import { ContentStatus, PlaybackSessionStatus } from "@prisma/client";
import { db } from "@/lib/db";

export async function runMaintenance(now = new Date()) {
  const [publishedMovies, publishedSeries, publishedEpisodes, expiredMovies, expiredSeries, expiredEvents, expiredSessions] = await db.$transaction([
    db.movie.updateMany({ where: { status: ContentStatus.SCHEDULED, publishedAt: { lte: now }, deletedAt: null }, data: { status: ContentStatus.PUBLISHED } }),
    db.series.updateMany({ where: { status: ContentStatus.SCHEDULED, publishedAt: { lte: now }, deletedAt: null }, data: { status: ContentStatus.PUBLISHED } }),
    db.episode.updateMany({ where: { status: ContentStatus.SCHEDULED, publishedAt: { lte: now }, deletedAt: null }, data: { status: ContentStatus.PUBLISHED } }),
    db.movie.updateMany({ where: { status: ContentStatus.PUBLISHED, rights: { some: {}, every: { availableUntil: { lt: now } } } }, data: { status: ContentStatus.EXPIRED } }),
    db.series.updateMany({ where: { status: ContentStatus.PUBLISHED, rights: { some: {}, every: { availableUntil: { lt: now } } } }, data: { status: ContentStatus.EXPIRED } }),
    db.liveEvent.updateMany({ where: { status: ContentStatus.PUBLISHED, rights: { some: {}, every: { availableUntil: { lt: now } } } }, data: { status: ContentStatus.EXPIRED } }),
    db.playbackSession.updateMany({ where: { status: PlaybackSessionStatus.ACTIVE, expiresAt: { lte: now } }, data: { status: PlaybackSessionStatus.EXPIRED, endedAt: now } }),
  ]);
  return {
    published: { movies: publishedMovies.count, series: publishedSeries.count, episodes: publishedEpisodes.count },
    expired: { movies: expiredMovies.count, series: expiredSeries.count, liveEvents: expiredEvents.count, playbackSessions: expiredSessions.count },
  };
}

export async function contentHealth() {
  const now = new Date();
  const week = new Date(now.getTime() + 7 * 86_400_000);
  const quarterHour = new Date(now.getTime() + 15 * 60_000);
  const [missingCaptions, failedAssets, expiringRights, imminentLiveEvents, moviesWaitingQc] = await Promise.all([
    db.videoAsset.count({ where: { status: "READY", subtitles: { none: {} } } }),
    db.videoAsset.count({ where: { status: "FAILED" } }),
    db.contentRights.count({ where: { availableUntil: { gt: now, lte: week } } }),
    db.liveEvent.count({ where: { startsAt: { gte: now, lte: quarterHour }, status: { in: ["SCHEDULED", "PUBLISHED"] } } }),
    db.movie.count({ where: { status: "QC" } }),
  ]);
  return { missingCaptions, failedAssets, expiringRights, imminentLiveEvents, moviesWaitingQc };
}
