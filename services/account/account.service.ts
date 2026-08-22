import "server-only";
import { UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { Errors } from "@/lib/api/errors";

export async function getAccount(userId: string) {
  const account = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, phone: true, name: true, status: true,
      lastLoginAt: true, createdAt: true, updatedAt: true,
      profiles: { select: { id: true, name: true, kidsMode: true, languageCode: true, maturityLevel: true } },
      subscription: { select: { status: true, currentPeriodEnd: true, cancelAtPeriodEnd: true, plan: { select: { code: true, name: true } } } },
      _count: { select: { devices: true } },
    },
  });
  if (!account || account.status === UserStatus.DELETED) throw Errors.auth();
  return account;
}

export async function updateAccount(userId: string, input: { name?: string; phone?: string | null }) {
  await getAccount(userId);
  return db.user.update({
    where: { id: userId },
    data: input,
    select: { id: true, email: true, phone: true, name: true, updatedAt: true },
  });
}

export async function requestAccountDeletion(userId: string) {
  const now = new Date();
  await db.$transaction([
    db.playbackSession.updateMany({ where: { userId, status: "ACTIVE" }, data: { status: "TERMINATED", endedAt: now } }),
    db.device.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now } }),
    db.user.update({
      where: { id: userId },
      data: { status: UserStatus.DELETED, deletedAt: now, email: null, phone: null, name: null },
    }),
  ]);
  return { deletionRequested: true, deletedAt: now.toISOString() };
}

export async function exportAccountData(userId: string) {
  await getAccount(userId);
  return db.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      id: true, email: true, phone: true, name: true, status: true, createdAt: true, updatedAt: true,
      profiles: {
        select: {
          id: true, name: true, languageCode: true, maturityLevel: true, kidsMode: true, createdAt: true,
          preference: true, parental: { select: { maximumMaturity: true, restrictProfileSwitching: true, autoplayRestricted: true } },
          history: true, progress: true, watchlist: true, ratings: true, searches: true,
          notificationPreference: true,
        },
      },
      devices: { select: { id: true, name: true, platform: true, countryCode: true, lastActiveAt: true, createdAt: true, revokedAt: true } },
      subscription: { select: { status: true, currentPeriodStart: true, currentPeriodEnd: true, cancelAtPeriodEnd: true, plan: { select: { code: true, name: true } } } },
    },
  });
}
