import { isFundusError } from "@fundusstack/core";
import { HTTPError, type Middleware } from "h3";

/**
 * Nitro middleware that hands every error of the routes and route
 * middleware to the error handler as an `HTTPError`. A `FundusError` is an
 * expected answer (`404`, `401`, `429`), so it is marked handled and h3 does
 * not print it as a crash; anything else stays unhandled. The error handler
 * finds the original error in the `HTTPError`.
 */
export const handOverErrors: Middleware = async (_event, next) => {
  try {
    return await next();
  } catch (error) {
    if (HTTPError.isError(error)) throw error;
    throw new HTTPError({ cause: error, unhandled: !isFundusError(error) });
  }
};
