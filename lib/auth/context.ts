import "server-only";
import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { Errors } from "@/lib/api/errors";

export interface RequestActor {
  authProviderId: string;
  userId: string | null;
}

function safeEqual(left: string, right: string) {
  const a=Buffer.from(left); const b=Buffer.from(right);
  return a.length===b.length && timingSafeEqual(a,b);
}

async function developmentActor(): Promise<RequestActor | null> {
  if (process.env.NODE_ENV === "production" || process.env.SKYBOX_ENABLE_DEV_AUTH !== "true") return null;
  const secret=process.env.SKYBOX_DEV_AUTH_SECRET;
  const values=await headers();
  const supplied=values.get("x-skybox-dev-secret") ?? "";
  if (!secret || !safeEqual(secret,supplied)) return null;
  const authProviderId=values.get("x-skybox-auth-id");
  if (!authProviderId) return null;
  const user=await db.user.findUnique({where:{authProviderId},select:{id:true}});
  return {authProviderId,userId:user?.id??null};
}

export async function getActor(): Promise<RequestActor | null> {
  const dev=await developmentActor();
  if (dev) return dev;
  if (!process.env.CLERK_SECRET_KEY || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  const {userId:authProviderId}=await auth();
  if (!authProviderId) return null;
  const user=await db.user.findUnique({where:{authProviderId},select:{id:true}});
  return {authProviderId,userId:user?.id??null};
}

export async function requireActor() {
  const actor=await getActor();
  if (!actor) throw Errors.auth();
  return actor;
}

export async function requireUser() {
  const actor=await requireActor();
  if (!actor.userId) throw Errors.auth();
  return {authProviderId:actor.authProviderId,userId:actor.userId};
}
