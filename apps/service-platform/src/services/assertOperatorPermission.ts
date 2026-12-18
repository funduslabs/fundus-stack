import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasOperatorPermission } from "./hasOperatorPermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Fails with `403` `permission_missing` unless the request's principal holds
 * the permission `operator` on the installation, for every operation whose
 * `x-fundus-permission` is `operator` (policy 09 § 9.8 (6)).
 */
export async function assertOperatorPermission(
  context: RequestContext,
): Promise<IResult<void, RequestError>> {
  const held = await hasOperatorPermission(context);
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionMissingError());
}
