import { FundusError, type FundusErrorCode } from "@fundusstack/core";
import type { ErrorObject } from "../interfaces/ErrorObject.ts";

/** Error codes for answers without a JSON:API error document, by HTTP status. */
const CODE_BY_STATUS: Readonly<Record<number, FundusErrorCode>> = {
  400: "bad_request",
  401: "unauthenticated",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  429: "rate_limited",
};

/**
 * Maps an error answer of the platform to `FundusError`: the `code` and
 * `detail` of the first JSON:API error object, the HTTP status, and in
 * `details` every error (`errors`, the shape `@fundusstack/server` writes
 * back) and `Retry-After` in seconds (`retryAfter`).
 */
export function toPlatformError(response: Response, body: unknown): FundusError {
  const errors = readErrorObjects(body);
  const first = errors[0];
  const retryAfter = Number(response.headers.get("retry-after") ?? Number.NaN);
  const code = typeof first?.code === "string" ? first.code : (CODE_BY_STATUS[response.status] ?? "internal");
  const message =
    textOf(first?.detail) ??
    textOf(first?.title) ??
    `The platform answered ${response.status} to ${response.url}.`;
  return new FundusError(code, message, {
    status: response.status,
    details: {
      errors: errors.map((error) => ({
        ...(typeof error.code === "string" ? { code: error.code } : {}),
        ...(textOf(error.detail) === undefined ? {} : { detail: error.detail }),
        ...(typeof error.source === "object" && error.source !== null ? { source: error.source } : {}),
      })),
      ...(Number.isFinite(retryAfter) ? { retryAfter } : {}),
    },
  });
}

/** The error objects of a JSON:API error document; none for any other body. */
function readErrorObjects(body: unknown): readonly ErrorObject[] {
  if (typeof body !== "object" || body === null || !("errors" in body) || !Array.isArray(body.errors))
    return [];
  return body.errors.filter((error): error is ErrorObject => typeof error === "object" && error !== null);
}

/** A non-empty string, or `undefined`. */
function textOf(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}
