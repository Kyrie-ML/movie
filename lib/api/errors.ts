import type { ApiErrorCode } from "@/types/api";

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const Errors = {
  auth: () => new ApiError("AUTH_REQUIRED", "Please sign in to continue.", 401),
  forbidden: () => new ApiError("FORBIDDEN", "You do not have permission to do that.", 403),
  profile: () => new ApiError("PROFILE_NOT_FOUND", "That profile could not be found.", 404),
  content: () => new ApiError("CONTENT_NOT_FOUND", "That title could not be found.", 404),
  unavailable: () => new ApiError("CONTENT_NOT_AVAILABLE", "This title is not currently available.", 403),
  region: () => new ApiError("REGION_BLOCKED", "This title isn't currently available in your region.", 403),
  plan: () => new ApiError("PLAN_REQUIRED", "Your current plan doesn't include this title.", 403),
  streams: () => new ApiError("STREAM_LIMIT_REACHED", "Too many devices are streaming right now.", 409),
  provider: (name: string) => new ApiError("PROVIDER_NOT_CONFIGURED", `${name} is not configured.`, 503),
};
