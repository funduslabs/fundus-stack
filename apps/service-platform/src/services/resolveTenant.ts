import { toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { writePlatformRequestState } from "./writePlatformRequestState.ts";
import { readRequestContext } from "./readRequestContext.ts";
import type { ISecurityScheme } from "../interfaces/ISecurityScheme.ts";
import { tenantOfAddress } from "./tenantOfAddress.ts";

/**
 * Route middleware: where the tenant of the operation comes from. An
 * operation that takes only a platform JWT takes it from the verified JWT
 * (`requireAuthentication`, `authenticateJwtCaller`), whatever the host; a
 * public operation and one of the authorisation server from `Host`
 * (`tenantOfAddress`), and adds it to the request context. With
 * `beingDeleted`, a tenant being deleted is served too. An operation for
 * demos has no tenant of its caller and takes the demo from its path.
 *
 * @param options - The operation's security alternatives and whether a tenant being deleted is served, and whether it is an operation for demos.
 * @returns The route middleware.
 */
export function resolveTenant(options: {
  readonly security: readonly (readonly ISecurityScheme[])[];
  readonly isBeingDeleted: boolean;
  readonly isForDemos: boolean;
}): Middleware {
  const { security, isBeingDeleted, isForDemos } = options;
  const isJwtOnly =
    security.length > 0 &&
    security.every((alternative) => alternative.length === 1 && alternative[0] === "productJwt");
  return async (event, next) => {
    if (isJwtOnly) {
      writePlatformRequestState(event, { tenantFromJwt: { isBeingDeleted, isForDemos } });
      return next();
    }
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const tenant = await tenantOfAddress(context.value, { isBeingDeleted });
    if (!tenant.isOk) return toHttpError(tenant.error);
    if (tenant.value !== undefined) writePlatformRequestState(event, { tenant: tenant.value });
    return next();
  };
}
