import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { assertSsoEnforceable } from "../../../services/assertSsoEnforceable.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";

/**
 * Refuses to start enforcing single sign-on unless the organization has an
 * active identity provider (`409` `identity_provider_required`) and an active
 * break-glass user (`409` `break_glass_user_required`), so nobody is locked
 * out. The caller holds the tenant's lock of single sign-on
 * (`lockSsoSignIn`), so a provider or break-glass user removed at the same
 * time is counted.
 *
 * @param transaction - The transaction of the change, which holds the lock of single sign-on.
 * @param current - The tenant before the change.
 * @param changes - What the change sets.
 * @returns Nothing, or the `409`.
 */
export async function assertSsoEnforcement(
  transaction: ITenantTransaction,
  current: ITenant,
  changes: ITenantChanges,
): Promise<IResult<void, IRequestError>> {
  if (current.settings.security.isSsoEnforced || changes.settings?.security.isSsoEnforced !== true) {
    return ok(undefined);
  }
  return assertSsoEnforceable(transaction, { pointer: "/data/attributes/settings/security/isSsoEnforced" });
}
