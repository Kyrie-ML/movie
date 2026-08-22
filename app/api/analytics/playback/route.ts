import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { recordPlaybackMetric } from "@/services/analytics/analytics.service";

const schema = z.object({
  playbackSessionId: z.string().cuid(), startupTimeMs: z.number().int().min(0).max(300_000).optional(),
  bufferingMs: z.number().int().min(0).max(86_400_000).default(0), watchTimeSeconds: z.number().int().min(0).max(86_400).default(0),
  averageBitrate: z.number().int().min(0).optional(), qualitySwitches: z.number().int().min(0).max(10_000).default(0),
  errorCode: z.string().max(100).optional(), device: z.string().max(100).optional(), browser: z.string().max(100).optional(),
  network: z.string().max(100).optional(), countryCode: z.string().length(2).transform((value) => value.toUpperCase()).optional(),
});

export async function POST(request: Request) {
  return handleApi(async () => recordPlaybackMetric((await requireUser()).userId, await parseJson(request, schema)), { status: 202 });
}
