import { checkPermission } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ICheckCallerPermissionArgs } from "../interfaces/ICheckCallerPermissionArgs.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";

/**
 * `403` `permission_missing` unless SpiceDB grants the caller the
 * permission on its token's tenant, as on the platform: the product's own JWT
 * has the permissions of services, a user's JWT only what the user holds,
 * whoever exchanged it.
 *
 * @param input - The shared state, the caller and the permission on the tenant it needs.
 * @returns Nothing when SpiceDB grants it, otherwise `permission_missing` or a SpiceDB failure.
 */
export async function checkCallerPermission(
  input: ICheckCallerPermissionArgs,
): Promise<IResult<void, IFakeError>> {
  const { state, caller, permission } = input;
  const checked = await checkPermission(state, {
    resource: { type: "tenant", id: caller.tenantId },
    permission,
    subject: subjectOfCaller(state, caller),
    consistency: { kind: "full" },
  });
  if (!checked.isOk) return err(spiceDbFailure(checked.error));
  if (checked.value.isAllowed) return ok(undefined);
  return err({ code: "permission_missing", detail: "You do not hold the permission this needs." });
}
