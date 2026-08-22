import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { ApiError } from "@/lib/api/errors";
import type { ApiFailure, ApiSuccess } from "@/types/api";

export function ok<T>(data: T, init?: ResponseInit, meta?: Record<string, unknown>) {
  return NextResponse.json<ApiSuccess<T>>({ success: true, data, ...(meta ? { meta } : {}) }, init);
}

export function failure(error: ApiError) {
  return NextResponse.json<ApiFailure>({ success: false, error: { code: error.code, message: error.message, ...(error.details === undefined ? {} : { details: error.details }) } }, { status: error.status });
}

export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError("INVALID_INPUT", "The request contains invalid data.", 400, parsed.error.flatten());
  return parsed.data;
}

export async function handleApi<T>(operation: () => Promise<T | Response>, init?: ResponseInit): Promise<Response> {
  try {
    const result = await operation();
    return result instanceof Response ? result : ok(result, init);
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    if (error instanceof ZodError) return failure(new ApiError("INVALID_INPUT", "The request contains invalid data.", 400, error.flatten()));
    console.error(JSON.stringify({ level: "error", event: "api.unhandled", message: error instanceof Error ? error.message : "Unknown error" }));
    return failure(new ApiError("INTERNAL_ERROR", "Something went wrong. Please try again.", 500));
  }
}
