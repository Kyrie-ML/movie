const QUALITY_ORDER = ["360p", "480p", "720p", "1080p", "1440p", "2160p"] as const;

function normalizeQuality(value: string | undefined) {
  if (!value) return "1080p";
  return value.toUpperCase() === "4K" ? "2160p" : value.toLowerCase();
}

export function allowedPlaybackQuality(assetQuality: string | undefined, planQuality: string) {
  const asset = QUALITY_ORDER.indexOf(normalizeQuality(assetQuality) as (typeof QUALITY_ORDER)[number]);
  const plan = QUALITY_ORDER.indexOf(normalizeQuality(planQuality) as (typeof QUALITY_ORDER)[number]);
  return QUALITY_ORDER[Math.min(asset < 0 ? 3 : asset, plan < 0 ? 3 : plan)];
}

export function progressState(contentType: string, positionSeconds: number, durationSeconds: number) {
  const safeDuration = Math.max(1, durationSeconds);
  const progressPercent = Math.min(100, Math.max(0, (positionSeconds / safeDuration) * 100));
  const threshold = contentType === "EPISODE" ? 92 : 90;
  return { progressPercent, completed: progressPercent >= threshold };
}

export function isRightsWindowActive(availableFrom: Date, availableUntil: Date | null, now: Date) {
  return availableFrom <= now && (!availableUntil || availableUntil > now);
}
