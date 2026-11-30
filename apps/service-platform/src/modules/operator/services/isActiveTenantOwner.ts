import { checkPermission } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OwnerCheckInput } from "../interfaces/OwnerCheckInput.ts";

/**
 * Whether a user is an active owner of the tenant (`tenant#is_owner`:
 * holds the owner role and is a member), checked with full consistency.
 */
export async function isActiveTenantOwner(context: RequestContext, input: OwnerCheckInput): Promise<boolean> {
  const result = await checkPermission(context, {
    resource: { type: "tenant", id: input.tenantId },
    permission: "is_owner",
    subject: { type: "user", id: input.userId },
    consistency: { kind: "full" },
  });
  return result.allowed;
}
