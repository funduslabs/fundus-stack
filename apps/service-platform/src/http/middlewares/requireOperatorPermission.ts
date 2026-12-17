import type { Middleware } from "nitro/h3";
import { assertOperatorPermission } from "../../shared/authorization/assertOperatorPermission.ts";
import { readRequestContext } from "../readRequestContext.ts";

/**
 * Route middleware of an operation whose `x-fundus-permission` is
 * `operator`: the principal must hold the permission `operator` on the
 * installation in SpiceDB, otherwise `403` (policy 09 § 9.8 (6), (7)). Not
 * the kind of credential decides, so a session of an address that no longer
 * has the relationship is refused. Comes after `rateLimit`.
 */
export function requireOperatorPermission(): Middleware {
  return async (event, next) => {
    await assertOperatorPermission(readRequestContext(event));
    return next();
  };
}
