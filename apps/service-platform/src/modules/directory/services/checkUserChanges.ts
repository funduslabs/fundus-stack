import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ICheckUserChangesArgs } from "../interfaces/ICheckUserChangesArgs.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { assertBreakGlassRemains } from "./assertBreakGlassRemains.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { isLastActiveOwner } from "./isLastActiveOwner.ts";
import { lastOwnerError } from "./lastOwnerError.ts";
import { lockedFieldOf } from "./lockedFieldOf.ts";
import { managedExternallyError } from "./managedExternallyError.ts";

/**
 * Refuses the changes of a user that the rules forbid: a field the user's
 * connector maintains (`409` `managed_externally`), a taken `externalId`
 * (`409`), deactivating the last active owner (`409` `last_owner`), and
 * deactivating or un-flagging the last active break-glass user while single
 * sign-on is enforced (`409` `break_glass_user_required`).
 *
 * @param input - The transaction, the locked user and its changes.
 * @returns Nothing, or why the changes are refused.
 */
export async function checkUserChanges(input: ICheckUserChangesArgs): Promise<IResult<void, IRequestError>> {
  const { transaction, user, changes } = input;
  const locked = lockedFieldOf(user, changes);
  if (locked !== undefined) return err(managedExternallyError("user", locked));
  if (typeof changes.externalId === "string") {
    const holder = await findUserByExternalId(transaction, { externalId: changes.externalId });
    if (holder !== undefined) return err(externalIdTakenError("user"));
  }
  const breakGlass = await assertBreakGlassRemains(transaction, user, changes);
  if (!breakGlass.isOk) return breakGlass;
  if (changes.status !== "deactivated") return ok(undefined);
  const last = await isLastActiveOwner({ transaction, user });
  if (!last.isOk) return last;
  return last.value ? err(lastOwnerError("/data/attributes/status")) : ok(undefined);
}
