import { toHttpError } from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import type { IInstallationPermission } from "../interfaces/IInstallationPermission.ts";
import { assertInstallationPermission } from "./assertInstallationPermission.ts";
import { readRequestContext } from "./readRequestContext.ts";

/**
 * Route middleware of an operation whose `x-fundus-permission` is
 * `operator` or `demos`: the principal must hold the permission on the
 * installation in SpiceDB, otherwise `403` (policy 09 § 9.8 (6), (7)). Not
 * the kind of credential decides, so a session of an address that no longer
 * has the relationship is refused. Comes after `requireAuthentication`.
 *
 * @param permission - The permission on the installation.
 * @returns The route middleware.
 */
export function requireInstallationPermission(permission: IInstallationPermission): Middleware {
  return async (event, next) => {
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const permitted = await assertInstallationPermission(context.value, permission);
    if (!permitted.isOk) return toHttpError(permitted.error);
    return next();
  };
}
