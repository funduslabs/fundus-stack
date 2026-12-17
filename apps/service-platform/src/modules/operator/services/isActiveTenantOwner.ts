import { checkPermission } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { OwnerCheckInput } from "../interfaces/OwnerCheckInput.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Whether a user is an active owner of the tenant (`tenant#is_owner`:
 * holds the owner role and is a member), checked with full consistency.
 */
export async function isActiveTenantOwner(
  context: ApplicationContext,
  input: OwnerCheckInput,
): Promise<boolean> {
  const result = unwrapSpiceDb(
    await checkPermission(context, {
      resource: { type: "tenant", id: input.tenantId },
      permission: "is_owner",
      subject: { type: "user", id: input.userId },
      consistency: { kind: "full" },
    }),
  );
  return result.allowed;
}
