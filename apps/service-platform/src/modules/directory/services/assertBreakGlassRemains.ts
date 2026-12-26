import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { assertSsoSignInRemains } from "../../../services/assertSsoSignInRemains.ts";
import type { IUserChanges } from "../interfaces/IUserChanges.ts";

/**
 * Refuses to deactivate, delete or take the flag from the last active
 * break-glass user while the organization enforces single sign-on (`409`
 * `break_glass_user_required`, `assertSsoSignInRemains`): nobody could sign
 * in when the identity providers fail. Other users and other changes pass
 * without a lock.
 *
 * @param transaction - The transaction of the change.
 * @param user - The user as stored, locked.
 * @param changes - What an update sets; absent when the user is deleted.
 * @returns Nothing, or the `409`.
 */
export async function assertBreakGlassRemains(
  transaction: ITenantTransaction,
  user: IUser,
  changes?: IUserChanges,
): Promise<IResult<void, IRequestError>> {
  if (!user.isBreakGlass || user.status !== "active") return ok(undefined);
  const pointer = changes === undefined ? undefined : pointerOf(changes);
  if (changes !== undefined && pointer === undefined) return ok(undefined);
  return assertSsoSignInRemains(transaction, { exceptUserId: user.id, pointer });
}

/** The member of an update that takes a break-glass user away, if any. */
function pointerOf(changes: IUserChanges): string | undefined {
  if (changes.status === "deactivated") return "/data/attributes/status";
  return changes.isBreakGlass === false ? "/data/attributes/isBreakGlass" : undefined;
}
