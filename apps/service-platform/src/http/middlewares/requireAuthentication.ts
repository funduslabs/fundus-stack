import type { Middleware } from "nitro/h3";
import { readPlatformRequestState } from "../readPlatformRequestState.ts";
import { readRequestContext } from "../readRequestContext.ts";
import { authenticateJwtCaller } from "./authenticateJwtCaller.ts";
import { authenticateRequest } from "./authenticateRequest.ts";
import type { SecurityScheme } from "./interfaces/SecurityScheme.ts";

/**
 * Route middleware: the request must carry a credential of one of the
 * `security` alternatives (each a list of scheme names, as `security` of
 * `defineRouteMeta`); the principal is added to the request context.
 * `[]` is a public operation. A missing or invalid credential is `401`
 * (see `authenticateRequest`). Comes after `resolveTenant`: an operation
 * that takes only a platform JWT gets its tenant from the JWT
 * (`authenticateJwtCaller`); every other one looks its credentials up in the
 * tenant of the host.
 */
export function requireAuthentication(security: readonly (readonly SecurityScheme[])[]): Middleware {
  return async (event, next) => {
    const state = readPlatformRequestState(event);
    if (state.tenantFromJwt !== undefined) {
      const { tenant, principal } = await authenticateJwtCaller(
        readRequestContext(event),
        state.tenantFromJwt,
      );
      if (tenant !== undefined) state.tenant = tenant;
      state.principal = principal;
      return next();
    }
    const principal = await authenticateRequest(readRequestContext(event), security);
    if (principal !== undefined) state.principal = principal;
    return next();
  };
}
