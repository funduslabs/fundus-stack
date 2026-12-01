import type { Middleware } from "nitro/h3";
import { readPlatformRequestState } from "../readPlatformRequestState.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateRequest } from "./authenticateRequest.ts";
import type { SecurityScheme } from "./interfaces/SecurityScheme.ts";

/**
 * Route middleware: the request must carry a credential of one of the
 * `security` alternatives (each a list of scheme names, as `security` of
 * `defineRouteMeta`); the principal is added to the request context.
 * `[]` is a public operation. A missing or invalid credential is `401`
 * (see `authenticateRequest`). Comes after `servesServers`, because
 * credentials are looked up in the tenant of the host.
 */
export function requireAuthentication(security: readonly (readonly SecurityScheme[])[]): Middleware {
  return async (event, next) => {
    const principal = await authenticateRequest(readRequestContext(event), security);
    if (principal !== undefined) readPlatformRequestState(event).principal = principal;
    return next();
  };
}
