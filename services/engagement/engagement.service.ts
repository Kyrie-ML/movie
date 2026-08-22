import "server-only";
import type { ContentType, RatingValue } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { ensurePublishedContent } from "@/services/catalog/catalog.service";
import { requireOwnedProfile } from "@/services/profiles/profiles.service";

export async function rateTitle(userId: string, profileId: string, contentType: Extract<ContentType, "MOVIE" | "SERIES" | "EPISODE">, contentId: string, value: RatingValue) {
  await requireOwnedProfile(userId, profileId);
  if (!(await ensurePublishedContent(contentType, contentId))) throw new ApiError("CONTENT_NOT_FOUND", "That title could not be found.", 404);
  return db.rating.upsert({
    where: { profileId_contentType_contentId: { profileId, contentType, contentId } },
    create: { profileId, contentType, contentId, value },
    update: { value },
  });
}

export async function removeRating(userId: string, profileId: string, contentType: ContentType, contentId: string) {
  await requireOwnedProfile(userId, profileId);
  await db.rating.deleteMany({ where: { profileId, contentType, contentId } });
  return { removed: true };
}

export async function clearSearchHistory(userId: string, profileId: string) {
  await requireOwnedProfile(userId, profileId);
  const result = await db.searchEvent.deleteMany({ where: { profileId } });
  return { removed: result.count };
}

export async function resetRecommendations(userId: string, profileId: string) {
  await requireOwnedProfile(userId, profileId);
  const result = await db.recommendationEvent.deleteMany({ where: { profileId } });
  return { removed: result.count };
}
