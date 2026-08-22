import "server-only";
import { randomUUID } from "node:crypto";
import { ContentStatus,PermissionCode,Prisma,VideoStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { getVideoProvider } from "@/providers/video";

export interface CreateMovieInput{title:string;slug:string;synopsis:string;shortSynopsis?:string;releaseYear:number;runtimeSeconds:number;maturityRating?:string;maturityLevel:number;countryCode:string;languageCode:string;genreSlugs:string[]}
export async function createMovie(adminId:string,input:CreateMovieInput){return db.$transaction(async tx=>{const [country,language]=await Promise.all([tx.country.findUnique({where:{code:input.countryCode}}),tx.language.findUnique({where:{code:input.languageCode}})]);if(!country||!language)throw new ApiError("INVALID_INPUT","Country or language is not configured.",400);const movie=await tx.movie.create({data:{title:input.title,slug:input.slug,synopsis:input.synopsis,shortSynopsis:input.shortSynopsis,releaseYear:input.releaseYear,runtimeSeconds:input.runtimeSeconds,maturityRating:input.maturityRating,maturityLevel:input.maturityLevel,countryId:country.id,originalLanguageId:language.id,genres:{create:input.genreSlugs.map(slug=>({genre:{connect:{slug}}}))}},select:{id:true,title:true,slug:true,status:true}});await tx.auditLog.create({data:{actorId:adminId,action:"MOVIE_CREATED",resourceType:"Movie",resourceId:movie.id,newValue:input as unknown as Prisma.InputJsonObject}});return movie})}

export async function createVideoUpload(adminId:string,input:{contentType:"MOVIE"|"EPISODE";contentId:string;filename:string;fileSize:number;corsOrigin:string}){const pendingId=`pending:${randomUUID()}`;const asset=await db.videoAsset.create({data:{provider:process.env.VIDEO_PROVIDER??"unconfigured",providerAssetId:pendingId,status:VideoStatus.DRAFT,...(input.contentType==="MOVIE"?{movie:{connect:{id:input.contentId}}}:{episode:{connect:{id:input.contentId}}})},select:{id:true}});try{const session=await getVideoProvider().createUploadSession({videoAssetId:asset.id,filename:input.filename,fileSize:input.fileSize,corsOrigin:input.corsOrigin});await db.$transaction([db.videoUpload.create({data:{videoAssetId:asset.id,providerUploadId:session.id,filename:input.filename,fileSize:BigInt(input.fileSize),status:"CREATED"}}),db.auditLog.create({data:{actorId:adminId,action:"VIDEO_UPLOAD_CREATED",resourceType:"VideoAsset",resourceId:asset.id,newValue:{contentType:input.contentType,contentId:input.contentId,filename:input.filename,fileSize:input.fileSize}}})]);return{videoAssetId:asset.id,uploadId:session.id,uploadUrl:session.uploadUrl,expiresAt:session.expiresAt,resumable:session.resumable}}catch(error){await db.videoAsset.delete({where:{id:asset.id}});throw error}}

export async function markMovieQc(adminId:string,movieId:string){const previous=await db.movie.findUnique({where:{id:movieId},select:{status:true,qcPassedAt:true}});if(!previous)throw new ApiError("CONTENT_NOT_FOUND","That movie could not be found.",404);const movie=await db.movie.update({where:{id:movieId},data:{status:ContentStatus.READY,qcPassedAt:new Date()},select:{id:true,status:true,qcPassedAt:true}});await db.auditLog.create({data:{actorId:adminId,action:"MOVIE_QC_PASSED",resourceType:"Movie",resourceId:movieId,previousValue:previous as Prisma.InputJsonObject,newValue:movie as Prisma.InputJsonObject}});return movie}
export async function publishMovie(adminId:string,movieId:string,scheduleAt?:Date){const movie=await db.movie.findUnique({where:{id:movieId},include:{videoAsset:true,rights:{include:{territories:true}}}});if(!movie)throw new ApiError("CONTENT_NOT_FOUND","That movie could not be found.",404);const problems=[!movie.qcPassedAt?"QC has not passed":null,movie.videoAsset?.status!==VideoStatus.READY?"Video is not ready":null,!movie.posterAssetId?"Poster is missing":null,!movie.backdropAssetId?"Backdrop is missing":null,!movie.rights.some(right=>right.territories.some(territory=>territory.allowed))?"Territory rights are missing":null].filter(Boolean);if(problems.length)throw new ApiError("CONFLICT","This movie is not ready to publish.",409,{problems});const status=scheduleAt&&scheduleAt>new Date()?ContentStatus.SCHEDULED:ContentStatus.PUBLISHED;const updated=await db.movie.update({where:{id:movieId},data:{status,publishedAt:scheduleAt??new Date()},select:{id:true,status:true,publishedAt:true}});await db.auditLog.create({data:{actorId:adminId,action:status===ContentStatus.PUBLISHED?"MOVIE_PUBLISHED":"MOVIE_SCHEDULED",resourceType:"Movie",resourceId:movieId,previousValue:{status:movie.status},newValue:updated as Prisma.InputJsonObject}});return updated}

export async function listAdminMovies(cursor?: string) {
  const items = await db.movie.findMany({
    orderBy: { updatedAt: "desc" }, take: 51, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: { id: true, title: true, slug: true, status: true, releaseYear: true, publishedAt: true, updatedAt: true, videoAsset: { select: { status: true } } },
  });
  const hasMore = items.length > 50; if (hasMore) items.pop();
  return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
}

export async function getAdminMovie(movieId: string) {
  const movie = await db.movie.findUnique({ where: { id: movieId }, include: { genres: { include: { genre: true } }, videoAsset: { include: { upload: true, playbackAsset: true, subtitles: true, audioTracks: true, markers: true } }, rights: { include: { territories: { include: { country: true } } } } } });
  if (!movie) throw new ApiError("CONTENT_NOT_FOUND", "That movie could not be found.", 404);
  return movie;
}

export async function updateMovie(adminId: string, movieId: string, input: { title?: string; synopsis?: string; shortSynopsis?: string | null; releaseYear?: number; runtimeSeconds?: number; maturityRating?: string | null; maturityLevel?: number; featured?: boolean; trendingOverride?: boolean }) {
  const before = await db.movie.findUnique({ where: { id: movieId } });
  if (!before) throw new ApiError("CONTENT_NOT_FOUND", "That movie could not be found.", 404);
  const movie = await db.movie.update({ where: { id: movieId }, data: input });
  await db.auditLog.create({ data: { actorId: adminId, action: "MOVIE_UPDATED", resourceType: "Movie", resourceId: movieId, previousValue: before as unknown as Prisma.InputJsonObject, newValue: movie as unknown as Prisma.InputJsonObject } });
  return movie;
}

export async function archiveMovie(adminId: string, movieId: string) {
  const before = await db.movie.findUnique({ where: { id: movieId }, select: { status: true, deletedAt: true } });
  if (!before) throw new ApiError("CONTENT_NOT_FOUND", "That movie could not be found.", 404);
  const now = new Date();
  const movie = await db.movie.update({ where: { id: movieId }, data: { status: ContentStatus.ARCHIVED, deletedAt: now }, select: { id: true, status: true, deletedAt: true } });
  await db.auditLog.create({ data: { actorId: adminId, action: "MOVIE_ARCHIVED", resourceType: "Movie", resourceId: movieId, previousValue: before as Prisma.InputJsonObject, newValue: movie as Prisma.InputJsonObject } });
  return movie;
}

export async function getAdminUpload(uploadId: string) {
  const upload = await db.videoUpload.findUnique({ where: { id: uploadId }, include: { videoAsset: { select: { status: true, provider: true, providerAssetId: true } } } });
  if (!upload) throw new ApiError("CONTENT_NOT_FOUND", "That upload could not be found.", 404);
  return upload;
}

export async function cancelAdminUpload(adminId: string, uploadId: string) {
  const upload = await db.videoUpload.findUnique({ where: { id: uploadId }, include: { videoAsset: true } });
  if (!upload) throw new ApiError("CONTENT_NOT_FOUND", "That upload could not be found.", 404);
  if (["READY", "CANCELLED"].includes(upload.status)) throw new ApiError("CONFLICT", "This upload can no longer be cancelled.", 409);
  if (!upload.videoAsset.providerAssetId.startsWith("pending:")) await getVideoProvider().deleteAsset(upload.videoAsset.providerAssetId);
  const updated = await db.videoUpload.update({ where: { id: uploadId }, data: { status: "CANCELLED" } });
  await db.auditLog.create({ data: { actorId: adminId, action: "VIDEO_UPLOAD_CANCELLED", resourceType: "VideoUpload", resourceId: uploadId } });
  return updated;
}
export {PermissionCode};
