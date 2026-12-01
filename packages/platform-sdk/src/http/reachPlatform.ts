import { FundusError } from "@fundusstack/core";
import type { FetchFunction } from "../interfaces/FetchFunction.ts";

/**
 * Wraps `fetch` so that a platform that cannot be reached fails with
 * `FundusError` `unavailable` (`503`) instead of a bare `TypeError`.
 */
export function reachPlatform(fetchFunction: FetchFunction = (request) => fetch(request)): FetchFunction {
  return async (request) => {
    try {
      return await fetchFunction(request);
    } catch (error) {
      if (request.signal.aborted) throw error;
      throw new FundusError(
        "unavailable",
        `The platform could not be reached at ${new URL(request.url).origin}.`,
        {
          status: 503,
          cause: error,
        },
      );
    }
  };
}
