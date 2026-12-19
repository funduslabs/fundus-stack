import { toHttpError } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { assertOperatorPermission } from "./assertOperatorPermission.ts";
import { readRequestContext } from "./readRequestContext.ts";

/**
 * Route middleware of an operation whose `x-fundus-permission` is
 * `operator`: the principal must hold the permission `operator` on the
 * installation in SpiceDB, otherwise `403` (policy 09 § 9.8 (6), (7)). Not
 * the kind of credential decides, so a session of an address that no longer
 * has the relationship is refused. Comes after `requireAuthentication`.
 *
 * @returns The route middleware.
 */
export function requireOperatorPermission(): Middleware {
  return async (event, next) => {
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const permitted = await assertOperatorPermission(context.value);
    if (!permitted.isOk) return toHttpError(permitted.error);
    return next();
  };
}
