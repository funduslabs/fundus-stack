import type { IErrorCode } from "../../core/interfaces/IErrorCode.ts";
import { isErrorCode } from "../../core/services/isErrorCode.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IErrorObject } from "../interfaces/IErrorObject.ts";
import { readRetryAfter } from "../services/readRetryAfter.ts";

/** The code of an error answer without an error document, by its status. */
const CODE_BY_STATUS: Readonly<Record<number, IErrorCode>> = {
  400: "bad_request",
  401: "unauthenticated",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  429: "rate_limited",
} as const;

/**
 * Turns an error answer into an `ApiError` with the `code` and `detail` of
 * its first error object and the HTTP status; `errors` holds every error
 * object, `retryAfter` the seconds of `Retry-After`.
 *
 * @param service - The name of the service.
 * @param response - The answer.
 * @param body - Its parsed body.
 * @returns The error.
 */
export function toServiceError(service: string, response: Response, body: unknown): IApiError {
  const errors = readErrorObjects(body);
  const first = errors[0];
  const code = isErrorCode(first?.code) ? first.code : (CODE_BY_STATUS[response.status] ?? "internal");
  const detail =
    textOf(first?.detail) ??
    textOf(first?.title) ??
    `The ${service} answered ${response.status} to ${response.url}.`;
  return {
    code,
    detail,
    status: response.status,
    errors: errors.map((error) => ({
      ...(typeof error.code === "string" ? { code: error.code } : {}),
      ...(typeof error.detail === "string" && error.detail !== "" ? { detail: error.detail } : {}),
      ...(typeof error.source === "object" && error.source !== null ? { source: error.source } : {}),
    })),
    ...readRetryAfter(response),
  };
}

/** The error objects of an error document; none for any other body. */
function readErrorObjects(body: unknown): readonly IErrorObject[] {
  if (typeof body !== "object" || body === null || !("errors" in body) || !Array.isArray(body.errors))
    return [];
  return body.errors.filter((error): error is IErrorObject => typeof error === "object" && error !== null);
}

/** A non-empty string, or `undefined`. */
function textOf(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}
