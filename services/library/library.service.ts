import "server-only";
import type { ContentType } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { ensurePublishedContent } from "@/services/catalog/catalog.service";
import { requireOwnedProfile } from "@/services/profiles/profiles.service";

export async function getWatchlist(userId:string,profileId:string){await requireOwnedProfile(userId,profileId);return db.watchlistItem.findMany({where:{profileId},orderBy:{createdAt:"desc"},take:100})}
export async function addWatchlist(userId:string,profileId:string,contentType:Extract<ContentType,"MOVIE"|"SERIES"|"EPISODE">,contentId:string){await requireOwnedProfile(userId,profileId);if(!await ensurePublishedContent(contentType,contentId))throw new ApiError("CONTENT_NOT_FOUND","That title could not be found.",404);return db.watchlistItem.upsert({where:{profileId_contentType_contentId:{profileId,contentType,contentId}},create:{profileId,contentType,contentId},update:{},select:{id:true,contentType:true,contentId:true,createdAt:true}})}
export async function removeWatchlist(userId:string,profileId:string,contentType:ContentType,contentId:string){await requireOwnedProfile(userId,profileId);await db.watchlistItem.deleteMany({where:{profileId,contentType,contentId}});return {removed:true}}
export async function getHistory(userId:string,profileId:string,cursor?:string){await requireOwnedProfile(userId,profileId);return db.watchHistory.findMany({where:{profileId},take:50,...(cursor?{cursor:{id:cursor},skip:1}:{}),orderBy:{lastWatchedAt:"desc"}})}
export async function clearHistory(userId:string,profileId:string,contentType?:ContentType,contentId?:string){await requireOwnedProfile(userId,profileId);const where={profileId,...(contentType&&contentId?{contentType,contentId}:{})};const [history,progress]=await db.$transaction([db.watchHistory.deleteMany({where}),db.watchProgress.deleteMany({where})]);return {historyRemoved:history.count,progressRemoved:progress.count}}
