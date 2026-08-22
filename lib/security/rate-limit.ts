import "server-only";
import { Redis } from "@upstash/redis";
import { ApiError } from "@/lib/api/errors";

type Entry={count:number;resetAt:number};
const memory=new Map<string,Entry>();
let redis:Redis|null|undefined;

function getRedis(){
  if(redis!==undefined)return redis;
  redis=process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN?Redis.fromEnv():null;
  return redis;
}

export const getRedisClient=getRedis;

export async function assertRateLimit(key:string,limit=30,windowSeconds=60){
  const client=getRedis();
  if(client){
    const bucket=`skybox:rate:${key}:${Math.floor(Date.now()/(windowSeconds*1000))}`;
    const count=await client.incr(bucket);
    if(count===1)await client.expire(bucket,windowSeconds+2);
    if(count>limit)throw new ApiError("RATE_LIMITED","Too many requests. Please try again shortly.",429);
    return;
  }
  if(process.env.NODE_ENV==="production")throw new ApiError("PROVIDER_NOT_CONFIGURED","Rate limiting is unavailable.",503);
  const now=Date.now();const current=memory.get(key);
  const entry=!current||current.resetAt<=now?{count:1,resetAt:now+windowSeconds*1000}:{...current,count:current.count+1};
  memory.set(key,entry);
  if(entry.count>limit)throw new ApiError("RATE_LIMITED","Too many requests. Please try again shortly.",429);
}

export function requestFingerprint(request:Request,scope:string){
  const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||request.headers.get("x-real-ip")||"unknown";
  return `${scope}:${ip}`;
}
