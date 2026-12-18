import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CheckUserChangesInput } from "../interfaces/CheckUserChangesInput.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { isLastActiveOwner } from "./isLastActiveOwner.ts";
import { lastOwnerError } from "./lastOwnerError.ts";
import { lockedFieldOf } from "./lockedFieldOf.ts";
import { managedExternallyError } from "./managedExternallyError.ts";

/**
 * Refuses the changes of a user that the rules forbid: a field the user's
 * connector maintains (`409` `managed_externally`), a taken `externalId`
 * (`409`), and deactivating the last active owner (`409` `last_owner`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the locked user and its changes.
 * @returns Nothing, or why the changes are refused.
 */
export async function checkUserChanges(
  context: RequestContext,
  input: CheckUserChangesInput,
): Promise<IResult<void, RequestError>> {
  const { transaction, user, changes } = input;
  const locked = lockedFieldOf(user, changes);
  if (locked !== undefined) return err(managedExternallyError("user", locked));
  if (typeof changes.externalId === "string") {
    const holder = await findUserByExternalId(transaction, { externalId: changes.externalId });
    if (holder !== undefined) return err(externalIdTakenError("user"));
  }
  if (changes.status !== "deactivated") return ok(undefined);
  const last = await isLastActiveOwner(context, { transaction, user });
  if (!last.isOk) return last;
  return last.value ? err(lastOwnerError("/data/attributes/status")) : ok(undefined);
}
