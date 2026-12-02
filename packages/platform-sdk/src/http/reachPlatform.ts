import { FundusError, isFundusError } from "@funduslabs/core";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";

/**
 * Wraps `fetch` so that redirects are refused (a redirect would carry the
 * request body to another origin) and a platform that cannot be reached
 * fails with `FundusError` `unavailable` (`503`) instead of a bare
 * `TypeError`. A `FundusError` of the `fetch` itself (the module's
 * `usePlatform().fetch` throws error answers as one) passes unchanged.
 */
export function reachPlatform(fetchFunction: FetchFunction = (request) => fetch(request)): FetchFunction {
  return async (request) => {
    try {
      return await fetchFunction(new Request(request, { redirect: "error" }));
    } catch (error) {
      if (request.signal.aborted || isFundusError(error)) throw error;
      throw new FundusError(
        "unavailable",
        `The platform could not be reached at ${new URL(request.url).origin} without a redirect.`,
        { status: 503, cause: error },
      );
    }
  };
}
