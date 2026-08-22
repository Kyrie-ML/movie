import "server-only";
import type { ContentStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";

async function audit(adminId: string, action: string, resourceType: string, resourceId: string, value?: unknown) {
  await db.auditLog.create({ data: { actorId: adminId, action, resourceType, resourceId, newValue: value === undefined ? undefined : JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue } });
}

export async function createLiveChannel(adminId: string, input: { name: string; slug: string; description?: string; logoUrl?: string; enabled: boolean }) { const channel = await db.liveChannel.create({ data: input }); await audit(adminId, "LIVE_CHANNEL_CREATED", "LiveChannel", channel.id, input); return channel; }
export async function updateLiveChannel(adminId: string, id: string, input: { name?: string; slug?: string; description?: string | null; logoUrl?: string | null; enabled?: boolean }) { const channel = await db.liveChannel.update({ where: { id }, data: input }); await audit(adminId, "LIVE_CHANNEL_UPDATED", "LiveChannel", id, input); return channel; }
export async function createLiveProgram(adminId: string, input: { channelId: string; title: string; description?: string; startsAt: Date; endsAt: Date; maturityLevel: number }) { if (input.endsAt <= input.startsAt) throw new ApiError("INVALID_INPUT", "Program end time must be after its start time.", 400); const program = await db.liveProgram.create({ data: input }); await audit(adminId, "LIVE_PROGRAM_CREATED", "LiveProgram", program.id, input); return program; }
export async function updateLiveProgram(adminId: string, id: string, input: { title?: string; description?: string | null; startsAt?: Date; endsAt?: Date; maturityLevel?: number }) { const existing = await db.liveProgram.findUnique({ where: { id } }); if (!existing) throw new ApiError("CONTENT_NOT_FOUND", "That program could not be found.", 404); if ((input.endsAt ?? existing.endsAt) <= (input.startsAt ?? existing.startsAt)) throw new ApiError("INVALID_INPUT", "Program end time must be after its start time.", 400); const program = await db.liveProgram.update({ where: { id }, data: input }); await audit(adminId, "LIVE_PROGRAM_UPDATED", "LiveProgram", id, input); return program; }
export async function createLiveEvent(adminId: string, input: { title: string; slug: string; description?: string; startsAt: Date; endsAt?: Date; status: ContentStatus }) { const event = await db.liveEvent.create({ data: input }); await audit(adminId, "LIVE_EVENT_CREATED", "LiveEvent", event.id, input); return event; }
export async function updateLiveEvent(adminId: string, id: string, input: { title?: string; slug?: string; description?: string | null; startsAt?: Date; endsAt?: Date | null; status?: ContentStatus }) { const event = await db.liveEvent.update({ where: { id }, data: input }); await audit(adminId, input.status === "EXPIRED" ? "LIVE_EVENT_ENDED" : "LIVE_EVENT_UPDATED", "LiveEvent", id, input); return event; }

export async function adminSearch(query: string) {
  const contains = { contains: query, mode: "insensitive" as const };
  const [movies, series, people, users, uploads, collections, payments, channels, events] = await Promise.all([
    db.movie.findMany({ where: { title: contains }, take: 10, select: { id: true, title: true, status: true } }),
    db.series.findMany({ where: { title: contains }, take: 10, select: { id: true, title: true, status: true } }),
    db.person.findMany({ where: { name: contains }, take: 10, select: { id: true, name: true } }),
    db.user.findMany({ where: { OR: [{ email: contains }, { name: contains }] }, take: 10, select: { id: true, email: true, name: true, status: true } }),
    db.videoUpload.findMany({ where: { filename: contains }, take: 10, select: { id: true, filename: true, status: true } }),
    db.collection.findMany({ where: { name: contains }, take: 10, select: { id: true, name: true, slug: true } }),
    db.payment.findMany({ where: { providerRef: contains }, take: 10, select: { id: true, providerRef: true, status: true, amountMinor: true, currency: true } }),
    db.liveChannel.findMany({ where: { name: contains }, take: 10, select: { id: true, name: true, enabled: true } }),
    db.liveEvent.findMany({ where: { title: contains }, take: 10, select: { id: true, title: true, status: true, startsAt: true } }),
  ]);
  return { movies, series, people, users, uploads, collections, payments, channels, events };
}
