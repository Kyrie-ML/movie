import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ApiError, Errors } from "@/lib/api/errors";
import { hashPin, verifyPin } from "@/lib/security/pin";

export interface CreateProfileInput{name:string;kidsMode:boolean;languageCode:string;maturityLevel:number}

export function listProfiles(userId:string){return db.profile.findMany({where:{userId},select:{id:true,name:true,kidsMode:true,languageCode:true,maturityLevel:true,pinProtected:true,avatarAsset:{select:{publicUrl:true}},preference:{select:{autoplayNextEpisode:true,autoplayPreviews:true}}},orderBy:{createdAt:"asc"}})}

export async function createProfile(userId:string,input:CreateProfileInput){return db.$transaction(async tx=>{const subscription=await tx.subscription.findUnique({where:{userId},select:{status:true,plan:{select:{maximumProfiles:true}}}});const limit=subscription?.status==="ACTIVE"||subscription?.status==="TRIALING"?subscription.plan.maximumProfiles:1;const count=await tx.profile.count({where:{userId}});if(count>=limit)throw new ApiError("PLAN_REQUIRED",`Your plan supports up to ${limit} profile${limit===1?"":"s"}.`,409);return tx.profile.create({data:{userId,...input,preference:{create:{preferredLanguages:[input.languageCode],favouriteGenres:[]}},parental:{create:{maximumMaturity:input.maturityLevel}},notificationPreference:{create:{}}},select:{id:true,name:true,kidsMode:true,languageCode:true,maturityLevel:true,pinProtected:true}})},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable})}

export async function requireOwnedProfile(userId:string,profileId:string){const profile=await db.profile.findFirst({where:{id:profileId,userId},select:{id:true,userId:true,maturityLevel:true,kidsMode:true,pinHash:true,parental:true}});if(!profile)throw Errors.profile();return profile}

export async function updateProfile(userId:string,profileId:string,input:Partial<CreateProfileInput>){await requireOwnedProfile(userId,profileId);return db.profile.update({where:{id:profileId},data:{...input,...(input.maturityLevel===undefined?{}:{parental:{upsert:{create:{maximumMaturity:input.maturityLevel},update:{maximumMaturity:input.maturityLevel}}}})},select:{id:true,name:true,kidsMode:true,languageCode:true,maturityLevel:true,pinProtected:true}})}
export async function deleteProfile(userId:string,profileId:string){await requireOwnedProfile(userId,profileId);await db.profile.delete({where:{id:profileId}});return {deleted:true}}
export async function setProfilePin(userId:string,profileId:string,pin:string){await requireOwnedProfile(userId,profileId);await db.profile.update({where:{id:profileId},data:{pinHash:hashPin(pin),pinProtected:true}});return {protected:true}}
export async function checkProfilePin(userId:string,profileId:string,pin:string){const profile=await requireOwnedProfile(userId,profileId);if(!profile.pinHash||!verifyPin(pin,profile.pinHash))throw new ApiError("FORBIDDEN","That PIN is not correct.",403);return {valid:true}}
