import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISsoGuardArgs } from "../interfaces/ISsoGuardArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { lockSsoSignIn } from "../repositories/lockSsoSignIn.ts";
import { readTenantSettings } from "../repositories/readTenantSettings.ts";
import { assertSsoEnforceable } from "./assertSsoEnforceable.ts";

/**
 * Before a change disables or deletes an identity provider, or deactivates,
 * deletes or takes the flag from a break-glass user: takes the tenant's
 * lock of single sign-on (`lockSsoSignIn`) and, while the tenant enforces
 * it, refuses the change when it would leave no active identity provider or
 * no active break-glass user (`assertSsoEnforceable`, `409`). Enforcing it
 * takes the same lock, so no two of these changes can both pass.
 *
 * @param transaction - The transaction of the change.
 * @param input - What the change takes away, and where in the document it is.
 * @returns Nothing, or the `409`.
 */
export async function assertSsoSignInRemains(
  transaction: ITenantTransaction,
  input: ISsoGuardArgs,
): Promise<IResult<void, IRequestError>> {
  await lockSsoSignIn(transaction);
  const settings = await readTenantSettings(transaction);
  if (settings?.security.isSsoEnforced !== true) return ok(undefined);
  return assertSsoEnforceable(transaction, input);
}
