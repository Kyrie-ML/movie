import "server-only";
import type { ContentType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { Errors } from "@/lib/api/errors";

export async function recordEvent(input: {
  userId: string | null;
  profileId?: string;
  sessionId?: string;
  type: string;
  contentType?: ContentType;
  contentId?: string;
  countryCode?: string;
  properties?: Prisma.InputJsonValue;
}) {
  if (input.profileId && (!input.userId || !(await db.profile.count({ where: { id: input.profileId, userId: input.userId } })))) throw Errors.forbidden();
  return db.analyticsEvent.create({ data: input, select: { id: true, occurredAt: true } });
}

export async function recordPlaybackMetric(userId: string, input: {
  playbackSessionId: string;
  startupTimeMs?: number;
  bufferingMs?: number;
  watchTimeSeconds?: number;
  averageBitrate?: number;
  qualitySwitches?: number;
  errorCode?: string;
  device?: string;
  browser?: string;
  network?: string;
  countryCode?: string;
}) {
  const session = await db.playbackSession.findFirst({ where: { id: input.playbackSessionId, userId }, select: { id: true } });
  if (!session) throw Errors.forbidden();
  return db.playbackMetric.create({ data: input, select: { id: true, recordedAt: true } });
}

export async function analyticsOverview() {
  const now = new Date();
  const dayStart = new Date(now); dayStart.setUTCHours(0, 0, 0, 0);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [activeViewers, concurrentStreams, watch, newSubscribers, cancellations, revenue, processingAssets, failedAssets, upcomingLiveEvents, waitingQc, expiringRights] = await Promise.all([
    db.playbackSession.groupBy({ by: ["userId"], where: { status: "ACTIVE", expiresAt: { gt: now } } }).then((rows) => rows.length),
    db.playbackSession.count({ where: { status: "ACTIVE", expiresAt: { gt: now } } }),
    db.playbackMetric.aggregate({ where: { recordedAt: { gte: dayStart } }, _sum: { watchTimeSeconds: true } }),
    db.subscription.count({ where: { createdAt: { gte: monthStart } } }),
    db.subscription.count({ where: { status: "CANCELLED", updatedAt: { gte: monthStart } } }),
    db.payment.aggregate({ where: { status: "SUCCEEDED", verifiedAt: { gte: dayStart } }, _sum: { amountMinor: true } }),
    db.videoAsset.count({ where: { status: { in: ["UPLOADING", "PROCESSING"] } } }),
    db.videoAsset.count({ where: { status: "FAILED" } }),
    db.liveEvent.count({ where: { startsAt: { gte: now }, status: { in: ["SCHEDULED", "PUBLISHED"] } } }),
    db.movie.count({ where: { status: "QC" } }),
    db.contentRights.count({ where: { availableUntil: { gt: now, lte: new Date(now.getTime() + 7 * 86_400_000) } } }),
  ]);
  return { activeViewers, concurrentStreams, watchHoursToday: (watch._sum.watchTimeSeconds ?? 0) / 3600, newSubscribers, cancellations, revenueTodayMinor: revenue._sum.amountMinor ?? 0, processingAssets, failedAssets, upcomingLiveEvents, waitingQc, expiringRights };
}

export async function contentAnalytics(contentType?: ContentType, contentId?: string) {
  const where = { ...(contentType ? { contentType } : {}), ...(contentId ? { contentId } : {}) };
  const [starts, completions, watchlistAdds, recommendationDiscovery] = await Promise.all([
    db.analyticsEvent.count({ where: { ...where, type: "PLAY_STARTED" } }),
    db.analyticsEvent.count({ where: { ...where, type: "PLAY_COMPLETED" } }),
    db.analyticsEvent.count({ where: { ...where, type: "WATCHLIST_ADD" } }),
    db.analyticsEvent.count({ where: { ...where, type: "CONTENT_OPENED", properties: { path: ["source"], equals: "recommendation" } } }),
  ]);
  return { contentType: contentType ?? null, contentId: contentId ?? null, starts, completions, completionRate: starts ? completions / starts : 0, watchlistAdds, recommendationDiscovery };
}

export async function playbackAnalytics() {
  const [metrics, errors] = await Promise.all([
    db.playbackMetric.aggregate({ _count: true, _avg: { startupTimeMs: true, bufferingMs: true, watchTimeSeconds: true, averageBitrate: true } }),
    db.playbackMetric.count({ where: { errorCode: { not: null } } }),
  ]);
  return { samples: metrics._count, averageStartupTimeMs: metrics._avg.startupTimeMs, averageBufferingMs: metrics._avg.bufferingMs, averageWatchTimeSeconds: metrics._avg.watchTimeSeconds, averageBitrate: metrics._avg.averageBitrate, errors, errorRate: metrics._count ? errors / metrics._count : 0 };
}

export async function subscriptionAnalytics() {
  const [states, revenue] = await Promise.all([
    db.subscription.groupBy({ by: ["status"], _count: { status: true } }),
    db.payment.groupBy({ by: ["currency"], where: { status: "SUCCEEDED" }, _sum: { amountMinor: true }, _count: true }),
  ]);
  return { states: states.map((row) => ({ status: row.status, count: row._count.status })), revenue };
}

export async function liveAnalytics() {
  const now = new Date();
  const [activeStreams, upcomingEvents, currentPrograms] = await Promise.all([
    db.playbackSession.count({ where: { contentType: { in: ["LIVE_CHANNEL", "LIVE_EVENT"] }, status: "ACTIVE", expiresAt: { gt: now } } }),
    db.liveEvent.count({ where: { startsAt: { gte: now }, status: { in: ["SCHEDULED", "PUBLISHED"] } } }),
    db.liveProgram.count({ where: { startsAt: { lte: now }, endsAt: { gt: now } } }),
  ]);
  return { activeStreams, upcomingEvents, currentPrograms };
}
