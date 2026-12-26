import { attempt } from "../../core/services/attempt.ts";
import { isErrorCode } from "../../core/services/isErrorCode.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IFetchFunction } from "../interfaces/IFetchFunction.ts";
import { toErrorResponse } from "./toErrorResponse.ts";

/**
 * Wraps `fetch` for a service: redirects are refused, and a request that
 * cannot be sent is answered with an error document instead of a rejection
 * (see `toErrorResponse`): `client_closed_request` (`499`) once its signal
 * aborted, the code and status of an error with a registry code that the
 * `fetch` failed with (a transport's, also of another copy of
 * `@fundusstack/platform-sdk/core`) with the error objects and `retryAfter` of its
 * `details`, `unavailable` (`503`) otherwise.
 *
 * @param service - The name of the service.
 * @param fetchFunction - The `fetch` to wrap; the global one by default.
 * @returns The wrapped `fetch`.
 */
export function reachService(
  service: string,
  fetchFunction: IFetchFunction = (request) => fetch(request),
): IFetchFunction {
  return async (request) => {
    const answer = await attempt(() => fetchFunction(new Request(request, { redirect: "error" })));
    if (answer.isOk) return answer.value;
    return toErrorResponse(failureOf(service, request, answer.error));
  };
}

/** The error of a request that could not be sent. */
function failureOf(service: string, request: Request, error: unknown): IApiError {
  if (request.signal.aborted) {
    return {
      code: "client_closed_request",
      detail: "The request was cancelled.",
      status: 499,
      errors: [],
      cause: error,
    };
  }
  if (isCodedError(error)) {
    return {
      code: error.code,
      detail: error.message,
      status: error.status,
      ...detailsOf(error),
      cause: error,
    };
  }
  return {
    code: "unavailable",
    detail: `The ${service} could not be reached at ${new URL(request.url).origin} without a redirect.`,
    status: 503,
    errors: [],
    cause: error,
  };
}

/** Whether an error carries a code of the registry and an HTTP status, like `FundusError`. */
function isCodedError(error: unknown): error is Error & { code: IApiError["code"]; status: number } {
  return (
    error instanceof Error &&
    "code" in error &&
    isErrorCode(error.code) &&
    "status" in error &&
    typeof error.status === "number" &&
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status <= 599
  );
}

/**
 * The error objects (code, detail and `source`) and `retryAfter` that a coded
 * error of the platform's `fetch` keeps in its `details`, as `FundusError`
 * does for an error answer; none for anything else.
 */
function detailsOf(error: Error): Pick<IApiError, "errors" | "retryAfter"> {
  const details = "details" in error ? error.details : undefined;
  if (typeof details !== "object" || details === null) return { errors: [] };
  const objects = "errors" in details && Array.isArray(details.errors) ? details.errors : [];
  const errors = objects.flatMap((entry: unknown) =>
    typeof entry === "object" && entry !== null ? [errorObjectOf(entry)] : [],
  );
  const retryAfter = "retryAfter" in details ? details.retryAfter : undefined;
  return typeof retryAfter === "number" ? { errors, retryAfter } : { errors };
}

/** The members of an error object that an `ApiError` keeps. */
function errorObjectOf(entry: object): IApiError["errors"][number] {
  const code = "code" in entry && typeof entry.code === "string" ? { code: entry.code } : {};
  const detail = "detail" in entry && typeof entry.detail === "string" ? { detail: entry.detail } : {};
  const source =
    "source" in entry && typeof entry.source === "object" && entry.source !== null
      ? { source: entry.source }
      : {};
  return { ...code, ...detail, ...source };
}
