import { toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { readPlatformRequestState } from "./readPlatformRequestState.ts";
import { writePlatformRequestState } from "./writePlatformRequestState.ts";
import { readOperationsContext } from "./readOperationsContext.ts";
import { authenticateJwtCaller } from "./authenticateJwtCaller.ts";
import { authenticateRequest } from "./authenticateRequest.ts";
import type { ISecurityScheme } from "../interfaces/ISecurityScheme.ts";

/**
 * Route middleware: the request must carry a credential of one of the
 * `security` alternatives (each a list of scheme names, as `security` of
 * `defineRouteMeta`); the principal is added to the request context.
 * `[]` is a public operation. A missing or invalid credential is `401`
 * (see `authenticateRequest`). Comes after `resolveTenant`: an operation
 * that takes only a platform JWT gets its tenant from the JWT
 * (`authenticateJwtCaller`); every other one looks its credentials up in the
 * tenant of the host.
 *
 * @param security - The operation's alternatives of scheme names; empty for a public operation.
 * @returns The route middleware.
 */
export function requireAuthentication(security: readonly (readonly ISecurityScheme[])[]): Middleware {
  return async (event, next) => {
    const state = readPlatformRequestState(event);
    const context = readOperationsContext(event);
    if (!context.isOk) return toHttpError(context.error);
    if (state.tenantFromJwt !== undefined) {
      const caller = await authenticateJwtCaller(context.value, state.tenantFromJwt);
      if (!caller.isOk) return toHttpError(caller.error);
      writePlatformRequestState(event, {
        ...(caller.value.tenant === undefined ? {} : { tenant: caller.value.tenant }),
        principal: caller.value.principal,
      });
      return next();
    }
    const principal = await authenticateRequest(context.value, security);
    if (!principal.isOk) return toHttpError(principal.error);
    if (principal.value !== undefined) writePlatformRequestState(event, { principal: principal.value });
    return next();
  };
}
