import "server-only";
import { importPKCS8,SignJWT } from "jose";
import { z } from "zod";
import { Errors } from "@/lib/api/errors";
import type { CreateUploadInput,PlaybackAuthorization,PlaybackContext,ProviderAsset,UploadSession,VideoProvider } from "@/providers/video/types";

const uploadSchema=z.object({data:z.object({id:z.string(),url:z.string().url(),timeout:z.number().optional()})});
const assetSchema=z.object({data:z.object({id:z.string(),status:z.string(),duration:z.number().optional(),max_stored_resolution:z.string().optional(),playback_ids:z.array(z.object({id:z.string()})).optional()})});

function credentials(){const id=process.env.MUX_TOKEN_ID,secret=process.env.MUX_TOKEN_SECRET;if(!id||!secret)throw Errors.provider("Mux video");return `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`}
async function muxFetch(path:string,init?:RequestInit){const response=await fetch(`https://api.mux.com/video/v1${path}`,{...init,headers:{Authorization:credentials(),"Content-Type":"application/json",...init?.headers},cache:"no-store"});if(!response.ok)throw new Error(`MUX_${response.status}`);return response}

export class MuxVideoProvider implements VideoProvider{
  async createUploadSession(input:CreateUploadInput):Promise<UploadSession>{const response=await muxFetch("/uploads",{method:"POST",body:JSON.stringify({cors_origin:input.corsOrigin,new_asset_settings:{passthrough:input.videoAssetId,playback_policies:["signed"],video_quality:"plus"}})});const parsed=uploadSchema.parse(await response.json());return{id:parsed.data.id,uploadUrl:parsed.data.url,expiresAt:new Date(Date.now()+(parsed.data.timeout??3600)*1000).toISOString(),resumable:true}}
  async getAsset(assetId:string):Promise<ProviderAsset>{const parsed=assetSchema.parse(await (await muxFetch(`/assets/${assetId}`)).json());const status=parsed.data.status==="ready"?"READY":parsed.data.status==="errored"?"FAILED":"PROCESSING";return{id:parsed.data.id,status,durationSeconds:parsed.data.duration?Math.round(parsed.data.duration):undefined,maxResolution:parsed.data.max_stored_resolution,playbackId:parsed.data.playback_ids?.[0]?.id}}
  async createPlaybackAuthorization(context:PlaybackContext):Promise<PlaybackAuthorization>{const keyId=process.env.MUX_SIGNING_KEY_ID,encoded=process.env.MUX_SIGNING_PRIVATE_KEY_BASE64;if(!keyId||!encoded)throw Errors.provider("Mux signed playback");const privateKey=await importPKCS8(Buffer.from(encoded,"base64").toString("utf8"),"RS256");const expiresAt=new Date(Date.now()+context.expiresInSeconds*1000);const token=await new SignJWT({sub:context.playbackId,aud:"v",sid:context.sessionId,viewer:context.viewerId,max_resolution:context.maxResolution}).setProtectedHeader({alg:"RS256",kid:keyId,typ:"JWT"}).setIssuedAt().setExpirationTime(Math.floor(expiresAt.getTime()/1000)).sign(privateKey);return{playbackUrl:`https://stream.mux.com/${context.playbackId}.m3u8?token=${token}`,token,expiresAt:expiresAt.toISOString()}}
  async deleteAsset(assetId:string){await muxFetch(`/assets/${assetId}`,{method:"DELETE"})}
}
