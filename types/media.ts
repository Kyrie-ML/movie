export type MediaKind = "movie" | "series" | "live";

export interface MediaTitle {
  id: string;
  slug: string;
  title: string;
  eyebrow?: string;
  kind: MediaKind;
  year: number;
  maturity: string;
  duration: string;
  genres: string[];
  synopsis: string;
  accent: string;
  accentSoft: string;
  visual: string;
  rank?: number;
  progress?: number;
  match?: number;
  quality?: "HD" | "4K";
  country?: string;
  language?: string;
  runtimeMinutes?: number;
  rating?: number;
  cast?: string[];
  director?: string;
}

export type VideoStatus = "DRAFT" | "UPLOADING" | "PROCESSING" | "READY" | "FAILED" | "PUBLISHED" | "ARCHIVED";
export interface PlaybackAsset { id: string; provider: "mux" | "cloudflare" | "aws"; providerAssetId: string; playbackId?: string; status: VideoStatus; durationSeconds?: number; maxResolution?: string; }
