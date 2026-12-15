import { isFundusError } from "@fundusstack/core";
import { HTTPError, type Middleware } from "h3";
import { toInternalError } from "../jsonApi/toInternalError.ts";

/**
 * Nitro middleware that hands every error of the routes and route
 * middleware to the error handler as an `HTTPError`, marked handled: h3
 * prints an unhandled one with its message, and the error handler logs
 * every server error itself. The error handler finds the `FundusError`
 * in the `HTTPError`, a `500` `internal` with the original as `cause` for
 * anything else.
 */
export const handOverErrors: Middleware = async (_event, next) => {
  try {
    return await next();
  } catch (error) {
    if (HTTPError.isError(error)) throw error;
    throw new HTTPError({ cause: isFundusError(error) ? error : toInternalError(error), unhandled: false });
  }
};
