import "server-only";
import { AccessModel,ContentStatus,ContentType,PlaybackSessionStatus,Prisma,SubscriptionStatus,VideoStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError,Errors } from "@/lib/api/errors";
import { getRedisClient } from "@/lib/security/rate-limit";
import { getVideoProvider } from "@/providers/video";
import { requireOwnedProfile } from "@/services/profiles/profiles.service";
import { allowedPlaybackQuality, progressState } from "@/services/playback/policy";

export interface AuthorizeInput{assetId:string;profileId:string;deviceId:string;countryCode:string}

export async function authorizePlayback(userId:string,input:AuthorizeInput){
  const profile=await requireOwnedProfile(userId,input.profileId);
  const asset=await db.videoAsset.findUnique({
    where:{id:input.assetId},
    include:{
      playbackAsset:true,
      subtitles:{include:{language:true}},
      audioTracks:{include:{language:true}},
      markers:true,
      movie:{include:{rights:{include:{territories:{include:{country:true}}}}}},
      episode:{include:{season:{include:{series:{include:{rights:{include:{territories:{include:{country:true}}}}}}}}}},
    },
  });
  if(!asset||asset.status!==VideoStatus.READY||!asset.playbackAsset)throw new ApiError("PLAYBACK_FAILED","We couldn't play this title right now.",503);
  const movie=asset.movie,episode=asset.episode,series=episode?.season.series;
  const status=movie?.status??episode?.status,maturity=movie?.maturityLevel??series?.maturityLevel??18;
  if(status!==ContentStatus.PUBLISHED)throw Errors.unavailable();
  if(maturity>Math.min(profile.maturityLevel,profile.parental?.maximumMaturity??18))throw Errors.forbidden();
  const contentType=movie?ContentType.MOVIE:ContentType.EPISODE,contentId=movie?.id??episode?.id;
  if(!contentId)throw Errors.content();
  if(profile.parental&&await db.blockedTitle.findUnique({where:{parentalControlId_contentType_contentId:{parentalControlId:profile.parental.id,contentType,contentId}}}))throw Errors.forbidden();
  const now=new Date();
  const rights=(movie?.rights??series?.rights??[]).find(right=>right.availableFrom<=now&&(!right.availableUntil||right.availableUntil>now)&&right.territories.some(territory=>territory.country.code===input.countryCode&&territory.allowed));
  if(!rights)throw Errors.region();
  const subscription=await db.subscription.findUnique({where:{userId},include:{plan:true}});
  const subscriptionActive=Boolean(subscription&&(subscription.status===SubscriptionStatus.ACTIVE||subscription.status===SubscriptionStatus.TRIALING)&&(!subscription.currentPeriodEnd||subscription.currentPeriodEnd>now));
  if(rights.accessModel===AccessModel.SUBSCRIPTION&&(!subscriptionActive||!subscription||!rights.subscriptionTiers.includes(subscription.plan.code)))throw Errors.plan();
  if(rights.accessModel===AccessModel.RENT||rights.accessModel===AccessModel.PURCHASE)throw new ApiError("PAYMENT_REQUIRED","This title requires a verified purchase.",402);
  const device=await db.device.findFirst({where:{id:input.deviceId,userId,revokedAt:null},select:{id:true}});
  if(!device)throw new ApiError("FORBIDDEN","This device is not authorized.",403);
  const maxStreams=subscriptionActive&&subscription?subscription.plan.maxConcurrentStreams:1;
  const session=await db.$transaction(async tx=>{
    await tx.playbackSession.updateMany({where:{userId,status:PlaybackSessionStatus.ACTIVE,lastHeartbeatAt:{lt:new Date(Date.now()-90_000)}},data:{status:PlaybackSessionStatus.EXPIRED}});
    const active=await tx.playbackSession.count({where:{userId,status:PlaybackSessionStatus.ACTIVE,lastHeartbeatAt:{gte:new Date(Date.now()-90_000)}}});
    if(active>=maxStreams)throw Errors.streams();
    return tx.playbackSession.create({data:{userId,profileId:profile.id,deviceId:device.id,assetId:asset.id,contentType,contentId,countryCode:input.countryCode,status:PlaybackSessionStatus.ACTIVE,expiresAt:new Date(Date.now()+90_000)}});
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  try{
    const maxResolution=allowedPlaybackQuality(asset.maxResolution??undefined,subscriptionActive&&subscription?subscription.plan.maxQuality:"720p");
    const grant=await getVideoProvider().createPlaybackAuthorization({playbackId:asset.playbackAsset.providerPlaybackId,viewerId:userId,sessionId:session.id,maxResolution,expiresInSeconds:300});
    await getRedisClient()?.set(`skybox:playback:${session.id}`,userId,{ex:90});
    return{...grant,sessionId:session.id,maxResolution,subtitles:asset.subtitles,audioTracks:asset.audioTracks,markers:asset.markers};
  }catch(error){
    await db.playbackSession.update({where:{id:session.id},data:{status:PlaybackSessionStatus.ENDED,endedAt:new Date()}});
    throw error;
  }
}

export async function heartbeat(userId:string,sessionId:string){const session=await db.playbackSession.findFirst({where:{id:sessionId,userId,status:PlaybackSessionStatus.ACTIVE}});if(!session||session.expiresAt<new Date())throw new ApiError("PLAYBACK_FAILED","This playback session has expired.",410);const expiresAt=new Date(Date.now()+90_000);await Promise.all([db.playbackSession.update({where:{id:sessionId},data:{lastHeartbeatAt:new Date(),expiresAt}}),getRedisClient()?.set(`skybox:playback:${sessionId}`,userId,{ex:90})]);return{sessionId,expiresAt:expiresAt.toISOString()}}
export async function saveProgress(userId:string,sessionId:string,positionSeconds:number,durationSeconds:number){const session=await db.playbackSession.findFirst({where:{id:sessionId,userId,status:PlaybackSessionStatus.ACTIVE}});if(!session)throw new ApiError("PLAYBACK_FAILED","This playback session is not active.",409);const {progressPercent,completed}=progressState(session.contentType,positionSeconds,durationSeconds);await db.$transaction([db.watchProgress.upsert({where:{profileId_contentType_contentId:{profileId:session.profileId,contentType:session.contentType,contentId:session.contentId}},create:{profileId:session.profileId,contentType:session.contentType,contentId:session.contentId,positionSeconds,durationSeconds,progressPercent,completed,lastWatchedAt:new Date()},update:{positionSeconds,durationSeconds,progressPercent,completed,lastWatchedAt:new Date()}}),db.watchHistory.upsert({where:{profileId_contentType_contentId:{profileId:session.profileId,contentType:session.contentType,contentId:session.contentId}},create:{profileId:session.profileId,contentType:session.contentType,contentId:session.contentId,positionSeconds,durationSeconds,completed,lastWatchedAt:new Date()},update:{positionSeconds,durationSeconds,completed,lastWatchedAt:new Date()}})]);return{positionSeconds,durationSeconds,progressPercent,completed}}
export async function endPlayback(userId:string,sessionId:string){const result=await db.playbackSession.updateMany({where:{id:sessionId,userId,status:PlaybackSessionStatus.ACTIVE},data:{status:PlaybackSessionStatus.ENDED,endedAt:new Date()}});await getRedisClient()?.del(`skybox:playback:${sessionId}`);return{ended:result.count===1}}
