export type ApiErrorCode =
  | "AUTH_REQUIRED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "PROFILE_NOT_FOUND"
  | "CONTENT_NOT_FOUND"
  | "CONTENT_NOT_AVAILABLE"
  | "REGION_BLOCKED"
  | "PLAN_REQUIRED"
  | "STREAM_LIMIT_REACHED"
  | "PAYMENT_REQUIRED"
  | "PLAYBACK_FAILED"
  | "UPLOAD_FAILED"
  | "RATE_LIMITED"
  | "PROVIDER_NOT_CONFIGURED"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export type ApiSuccess<T> = { success: true; data: T; meta?: Record<string, unknown> };
export type ApiFailure = { success: false; error: { code: ApiErrorCode; message: string; details?: unknown } };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type CursorPage<T> = { items: T[]; nextCursor: string | null };
