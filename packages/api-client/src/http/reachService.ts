import { attempt, isErrorCode } from "@fundusstack/core";
import type { ApiError } from "../interfaces/ApiError.ts";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";
import { toErrorResponse } from "./toErrorResponse.ts";

/**
 * Wraps `fetch` for a service: redirects are refused, and a request that
 * cannot be sent is answered with an error document instead of a rejection
 * (see `toErrorResponse`): `client_closed_request` (`499`) once its signal
 * aborted, the code and status of an error with a registry code that the
 * `fetch` failed with (a transport's, also of another copy of
 * `@fundusstack/core`), `unavailable` (`503`) otherwise.
 *
 * @param service - The name of the service.
 * @param fetchFunction - The `fetch` to wrap; the global one by default.
 * @returns The wrapped `fetch`.
 */
export function reachService(
  service: string,
  fetchFunction: FetchFunction = (request) => fetch(request),
): FetchFunction {
  return async (request) => {
    const answer = await attempt(() => fetchFunction(new Request(request, { redirect: "error" })));
    if (answer.isOk) return answer.value;
    return toErrorResponse(failureOf(service, request, answer.error));
  };
}

/** The error of a request that could not be sent. */
function failureOf(service: string, request: Request, error: unknown): ApiError {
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
    return { code: error.code, detail: error.message, status: error.status, errors: [], cause: error };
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
function isCodedError(error: unknown): error is Error & { code: ApiError["code"]; status: number } {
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
