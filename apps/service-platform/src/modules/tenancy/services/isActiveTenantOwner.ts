import { checkPermission } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IIsActiveTenantOwnerArgs } from "../interfaces/IIsActiveTenantOwnerArgs.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Whether a user is an active owner of the tenant (`tenant#is_owner`:
 * holds the owner role and is a member), checked with full consistency.
 *
 * @param input - The tenant and the user.
 * @returns Whether the user is an active owner, or the `500` of a failed check.
 */
export async function isActiveTenantOwner(
  input: IIsActiveTenantOwnerArgs,
): Promise<IResult<boolean, IRequestError>> {
  const result = await checkPermission(useSpiceDb(), {
    resource: { type: "tenant", id: input.tenantId },
    permission: "is_owner",
    subject: { type: "user", id: input.userId },
    consistency: { kind: "full" },
  });
  return result.isOk ? ok(result.value.isAllowed) : err(spiceDbFailure(result.error));
}
