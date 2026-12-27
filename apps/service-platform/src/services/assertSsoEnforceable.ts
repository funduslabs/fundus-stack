import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISsoGuardArgs } from "../interfaces/ISsoGuardArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { countActiveBreakGlassUsers } from "../repositories/countActiveBreakGlassUsers.ts";
import { countActiveIdentityProviders } from "../repositories/countActiveIdentityProviders.ts";

/**
 * Refuses a state of the tenant in which enforced single sign-on would lock
 * everybody out: without an active identity provider (`409`
 * `identity_provider_required`), or without an active break-glass user, who
 * still signs in with an email code when the providers fail (`409`
 * `break_glass_user_required`). The caller holds the tenant's lock of
 * single sign-on (`lockSsoSignIn`), so concurrent changes cannot both pass.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - What the change takes away, and where in the document it is.
 * @returns Nothing, or the `409`.
 */
export async function assertSsoEnforceable(
  transaction: ITenantTransaction,
  input: ISsoGuardArgs,
): Promise<IResult<void, IRequestError>> {
  const source = input.pointer === undefined ? {} : { source: { pointer: input.pointer } };
  if ((await countActiveIdentityProviders(transaction, input)) === 0) {
    return err({
      code: "identity_provider_required",
      detail: "Single sign-on is enforced only while the organization has an active identity provider.",
      ...source,
    });
  }
  if ((await countActiveBreakGlassUsers(transaction, input)) === 0) {
    return err({
      code: "break_glass_user_required",
      detail:
        "Single sign-on is enforced only while the organization has an active break-glass user, who signs in with an email code.",
      ...source,
    });
  }
  return ok(undefined);
}
