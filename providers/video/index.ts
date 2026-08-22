import "server-only";
import { Errors } from "@/lib/api/errors";
import { MuxVideoProvider } from "@/providers/video/mux/provider";
import type { VideoProvider } from "@/providers/video/types";
let provider:VideoProvider|undefined;
export function getVideoProvider():VideoProvider{if(provider)return provider;switch(process.env.VIDEO_PROVIDER){case"mux":provider=new MuxVideoProvider();return provider;default:throw Errors.provider("Video provider")}}
export type * from "@/providers/video/types";
