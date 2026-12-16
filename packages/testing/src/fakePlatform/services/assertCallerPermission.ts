import { checkPermission } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import type { CallerPermissionInput } from "../interfaces/CallerPermissionInput.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Throws `403` `permission_missing` unless SpiceDB grants the caller the
 * permission on its token's tenant, as on the platform: the product's own JWT
 * has the permissions of services, a user's JWT only what the user holds,
 * whoever exchanged it.
 */
export async function assertCallerPermission(input: CallerPermissionInput): Promise<void> {
  const { state, caller, permission } = input;
  const { allowed } = unwrapSpiceDb(
    await checkPermission(state, {
      resource: { type: "tenant", id: caller.tenantId },
      permission,
      subject: subjectOfCaller(state, caller),
      consistency: { kind: "full" },
    }),
  );
  if (!allowed) {
    throw new FundusError("permission_missing", "You do not hold the permission this needs.", {
      status: 403,
    });
  }
}
