import "server-only";
import { db } from "@/lib/db";
import { requireOwnedProfile } from "@/services/profiles/profiles.service";

export interface NotificationSettings {
  inApp?: boolean;
  email?: boolean;
  push?: boolean;
  sms?: boolean;
  newReleases?: boolean;
  liveEvents?: boolean;
  billing?: boolean;
}

export async function listNotifications(userId: string, profileId: string, cursor?: string) {
  await requireOwnedProfile(userId, profileId);
  const items = await db.notification.findMany({
    where: { profileId },
    orderBy: { createdAt: "desc" },
    take: 31,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = items.length > 30;
  if (hasMore) items.pop();
  return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
}

export async function markNotificationRead(userId: string, profileId: string, notificationId: string) {
  await requireOwnedProfile(userId, profileId);
  await db.notification.updateMany({ where: { id: notificationId, profileId }, data: { readAt: new Date() } });
  return { read: true };
}

export async function getNotificationSettings(userId: string, profileId: string) {
  await requireOwnedProfile(userId, profileId);
  return db.notificationPreference.upsert({ where: { profileId }, create: { profileId }, update: {} });
}

export async function updateNotificationSettings(userId: string, profileId: string, settings: NotificationSettings) {
  await requireOwnedProfile(userId, profileId);
  return db.notificationPreference.upsert({ where: { profileId }, create: { profileId, ...settings }, update: settings });
}
