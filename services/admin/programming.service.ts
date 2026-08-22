import "server-only";
import { AccessModel, CollectionType, ContentType, HomepageModuleType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";

const asJson = (value: unknown) => JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

export async function getRights(contentType: "MOVIE" | "SERIES" | "LIVE_EVENT", contentId: string) {
  return db.contentRights.findMany({ where: contentType === "MOVIE" ? { movieId: contentId } : contentType === "SERIES" ? { seriesId: contentId } : { liveEventId: contentId }, include: { territories: { include: { country: true } } }, orderBy: { availableFrom: "asc" } });
}

export async function replaceRights(adminId: string, contentType: "MOVIE" | "SERIES" | "LIVE_EVENT", contentId: string, windows: Array<{ availableFrom: Date; availableUntil?: Date | null; subscriptionTiers: string[]; accessModel: AccessModel; rentalRights: boolean; purchaseRights: boolean; downloadRights: boolean; liveRights: boolean; territories: Array<{ countryCode: string; allowed: boolean }> }>) {
  const exists = contentType === "MOVIE" ? await db.movie.count({ where: { id: contentId } }) : contentType === "SERIES" ? await db.series.count({ where: { id: contentId } }) : await db.liveEvent.count({ where: { id: contentId } });
  if (!exists) throw new ApiError("CONTENT_NOT_FOUND", "That title could not be found.", 404);
  for (const window of windows) if (window.availableUntil && window.availableUntil <= window.availableFrom) throw new ApiError("INVALID_INPUT", "A rights end date must be after its start date.", 400);
  const codes = [...new Set(windows.flatMap((window) => window.territories.map((territory) => territory.countryCode)))];
  const countries = await db.country.findMany({ where: { code: { in: codes } }, select: { code: true } });
  if (countries.length !== codes.length) throw new ApiError("INVALID_INPUT", "One or more territories are not configured.", 400);
  const previous = await getRights(contentType, contentId);
  const where = contentType === "MOVIE" ? { movieId: contentId } : contentType === "SERIES" ? { seriesId: contentId } : { liveEventId: contentId };
  await db.$transaction(async (tx) => {
    await tx.contentRights.deleteMany({ where });
    for (const window of windows) {
      const { territories, ...rights } = window;
      await tx.contentRights.create({ data: { ...rights, ...(contentType === "MOVIE" ? { movieId: contentId } : contentType === "SERIES" ? { seriesId: contentId } : { liveEventId: contentId }), territories: { create: territories.map((territory) => ({ allowed: territory.allowed, country: { connect: { code: territory.countryCode } } })) } } });
    }
    await tx.auditLog.create({ data: { actorId: adminId, action: "RIGHTS_CHANGED", resourceType: contentType, resourceId: contentId, previousValue: asJson(previous), newValue: asJson(windows) } });
  });
  return getRights(contentType, contentId);
}

type CollectionItemInput = { contentType: ContentType; contentId: string; position: number };

export async function listCollections() { return db.collection.findMany({ orderBy: { updatedAt: "desc" }, include: { _count: { select: { items: true } } }, take: 100 }); }

export async function createCollection(adminId: string, input: { name: string; slug: string; description?: string; type: CollectionType; startsAt?: Date; endsAt?: Date; items: CollectionItemInput[] }) {
  const { items, ...data } = input;
  const collection = await db.collection.create({ data: { ...data, items: { create: items } }, include: { items: { orderBy: { position: "asc" } } } });
  await db.auditLog.create({ data: { actorId: adminId, action: "COLLECTION_CREATED", resourceType: "Collection", resourceId: collection.id } });
  return collection;
}

export async function updateCollection(adminId: string, id: string, input: { name?: string; slug?: string; description?: string | null; type?: CollectionType; startsAt?: Date | null; endsAt?: Date | null; items?: CollectionItemInput[] }) {
  const exists = await db.collection.count({ where: { id } }); if (!exists) throw new ApiError("CONTENT_NOT_FOUND", "That collection could not be found.", 404);
  const { items, ...data } = input;
  return db.$transaction(async (tx) => {
    if (items) { await tx.collectionItem.deleteMany({ where: { collectionId: id } }); await tx.collectionItem.createMany({ data: items.map((item) => ({ collectionId: id, ...item })) }); }
    const collection = await tx.collection.update({ where: { id }, data, include: { items: { orderBy: { position: "asc" } } } });
    await tx.auditLog.create({ data: { actorId: adminId, action: "COLLECTION_UPDATED", resourceType: "Collection", resourceId: id } });
    return collection;
  });
}

export async function deleteCollection(adminId: string, id: string) {
  return db.$transaction(async (tx) => { await tx.collection.delete({ where: { id } }); await tx.auditLog.create({ data: { actorId: adminId, action: "COLLECTION_DELETED", resourceType: "Collection", resourceId: id } }); return { deleted: true }; });
}

export async function listHomepageModules() { return db.homepageModule.findMany({ orderBy: { position: "asc" }, include: { collection: { select: { id: true, name: true, slug: true } } } }); }

export async function createHomepageModule(adminId: string, input: { title: string; type: HomepageModuleType; position: number; enabled: boolean; startsAt?: Date; endsAt?: Date; collectionId?: string; config?: unknown }) {
  const module = await db.homepageModule.create({ data: { ...input, config: input.config === undefined ? undefined : asJson(input.config) } });
  await db.auditLog.create({ data: { actorId: adminId, action: "HOMEPAGE_MODULE_CREATED", resourceType: "HomepageModule", resourceId: module.id } }); return module;
}

export async function updateHomepageModule(adminId: string, id: string, input: { title?: string; type?: HomepageModuleType; position?: number; enabled?: boolean; startsAt?: Date | null; endsAt?: Date | null; collectionId?: string | null; config?: unknown }) {
  const module = await db.homepageModule.update({ where: { id }, data: { ...input, config: input.config === undefined ? undefined : asJson(input.config) } });
  await db.auditLog.create({ data: { actorId: adminId, action: "HOMEPAGE_MODULE_UPDATED", resourceType: "HomepageModule", resourceId: id } }); return module;
}

export async function deleteHomepageModule(adminId: string, id: string) { return db.$transaction(async (tx) => { await tx.homepageModule.delete({ where: { id } }); await tx.auditLog.create({ data: { actorId: adminId, action: "HOMEPAGE_MODULE_DELETED", resourceType: "HomepageModule", resourceId: id } }); return { deleted: true }; }); }
