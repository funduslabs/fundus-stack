import { toHttpError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasOperatorPermission } from "./hasOperatorPermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Throws `403` `permission_missing` unless the request's principal holds
 * the permission `operator` on the installation, for every operation whose
 * `x-fundus-permission` is `operator` (policy 09 § 9.8 (6)).
 */
export async function assertOperatorPermission(context: RequestContext): Promise<void> {
  if (!(await hasOperatorPermission(context))) throw toHttpError(permissionMissingError());
}
