import type { Middleware } from "nitro/h3";
import { readPlatformRequestState } from "../readPlatformRequestState.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateInternalJwt } from "./authenticateInternalJwt.ts";
import { authenticateRequest } from "./authenticateRequest.ts";
import type { SecurityScheme } from "./interfaces/SecurityScheme.ts";

/**
 * Route middleware: the request must carry a credential of one of the
 * `security` alternatives (each a list of scheme names, as `security` of
 * `defineRouteMeta`); the principal is added to the request context.
 * `[]` is a public operation. A missing or invalid credential is `401`
 * (see `authenticateRequest`). Comes after `servesServers`, because
 * credentials are looked up in the tenant of the host. On the internal
 * address the request carries a platform JWT, whose tenant becomes the
 * request's (see `authenticateInternalJwt`).
 */
export function requireAuthentication(security: readonly (readonly SecurityScheme[])[]): Middleware {
  return async (event, next) => {
    const state = readPlatformRequestState(event);
    if (state.tenantFromJwt !== undefined) {
      const { tenant, principal } = await authenticateInternalJwt(
        readRequestContext(event),
        state.tenantFromJwt,
      );
      state.tenant = tenant;
      state.principal = principal;
      return next();
    }
    const principal = await authenticateRequest(readRequestContext(event), security);
    if (principal !== undefined) state.principal = principal;
    return next();
  };
}
