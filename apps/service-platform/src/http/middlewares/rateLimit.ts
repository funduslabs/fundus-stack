import type { Middleware } from "nitro/h3";
import { readRequestContext } from "../readRequestContext.ts";
import { enforceClientRateLimit } from "./enforceClientRateLimit.ts";

/**
 * Route middleware: counts the request against the client address's rate
 * limit (`429` beyond it, see `enforceClientRateLimit`). Every API
 * operation uses it, after authentication (ADR G-0013 §2.4);
 * health, version and `/_openapi.json` do not.
 */
export function rateLimit(): Middleware {
  return async (event, next) => {
    await enforceClientRateLimit(readRequestContext(event));
    return next();
  };
}
