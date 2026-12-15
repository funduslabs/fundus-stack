import { FundusError, isErrorCode, isFundusError } from "@fundusstack/core";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";

/**
 * Wraps `fetch` so that redirects are refused (a redirect would carry the
 * request body to another origin) and a service that cannot be reached
 * fails with `FundusError` `unavailable` (`503`) instead of a bare
 * `TypeError`. A `FundusError` of the `fetch` itself (the module's
 * `usePlatform().fetch` throws error answers as one) keeps its code,
 * status and details, also when it comes from another copy of
 * `@fundusstack/core` (the host's, in a federated remote).
 */
export function reachService(
  service: string,
  fetchFunction: FetchFunction = (request) => fetch(request),
): FetchFunction {
  return async (request) => {
    try {
      return await fetchFunction(new Request(request, { redirect: "error" }));
    } catch (error) {
      if (request.signal.aborted || isFundusError(error)) throw error;
      if (isForeignFundusError(error)) {
        throw new FundusError(isErrorCode(error.code) ? error.code : "internal", error.message, {
          status: error.status,
          ...(error.details === undefined ? {} : { details: error.details }),
          cause: error,
        });
      }
      throw new FundusError(
        "unavailable",
        `The ${service} could not be reached at ${new URL(request.url).origin} without a redirect.`,
        { status: 503, cause: error },
      );
    }
  };
}

/** A `FundusError` of another copy of `@fundusstack/core`, recognised by its shape. */
function isForeignFundusError(
  error: unknown,
): error is Error & { code: string; status: number; details?: Record<string, unknown> } {
  if (!(error instanceof Error) || error.name !== "FundusError") return false;
  const { code, status, details } = error as Error & Record<string, unknown>;
  return (
    typeof code === "string" &&
    typeof status === "number" &&
    Number.isInteger(status) &&
    (details === undefined || (typeof details === "object" && details !== null))
  );
}
