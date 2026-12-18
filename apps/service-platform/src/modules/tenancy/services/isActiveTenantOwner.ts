import { checkPermission } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { OwnerCheckInput } from "../interfaces/OwnerCheckInput.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/**
 * Whether a user is an active owner of the tenant (`tenant#is_owner`:
 * holds the owner role and is a member), checked with full consistency.
 *
 * @param context - The application context.
 * @param input - The tenant and the user.
 * @returns Whether the user is an active owner, or the `500` of a failed check.
 */
export async function isActiveTenantOwner(
  context: ApplicationContext,
  input: OwnerCheckInput,
): Promise<IResult<boolean, RequestError>> {
  const result = await checkPermission(context, {
    resource: { type: "tenant", id: input.tenantId },
    permission: "is_owner",
    subject: { type: "user", id: input.userId },
    consistency: { kind: "full" },
  });
  return result.isOk ? ok(result.value.allowed) : err(spiceDbFailure(result.error));
}
