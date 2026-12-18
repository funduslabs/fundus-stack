import { type IResult, ok } from "@fundusstack/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateUserPreferencesInput } from "../interfaces/UpdateUserPreferencesInput.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserChanges } from "../interfaces/UserChanges.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import { lockUser } from "../repositories/lockUser.ts";
import { updateUserRow } from "../repositories/updateUserRow.ts";
import { emitUserChangeEvents } from "./emitUserChangeEvents.ts";

/**
 * Changes the language or theme a user chose for themselves
 * (`platform.user.updated`): loads and locks the user (`undefined` when
 * gone), checks `If-Match` (`412`) and stores only what differs. The
 * caller selects the user by the principal; no permission is checked, and
 * a connector does not maintain either value.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the user, `If-Match` and the preferences.
 * @returns The user as stored, `undefined` when it is gone, or the `412`.
 */
export async function updateUserPreferences(
  context: RequestContext,
  input: UpdateUserPreferencesInput,
): Promise<IResult<User | undefined, IRequestError>> {
  const { transaction } = input;
  const user = await lockUser(transaction, { userId: input.userId });
  if (user === undefined || user.deletedAt !== null) return ok(undefined);
  const fresh = checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toUserResource(context, user)),
  });
  if (!fresh.isOk) return fresh;
  const changes: UserChanges = {
    ...(input.preferences.locale === undefined || input.preferences.locale === user.locale
      ? {}
      : { locale: input.preferences.locale }),
    ...(input.preferences.theme === undefined || input.preferences.theme === user.theme
      ? {}
      : { theme: input.preferences.theme }),
  };
  if (Object.keys(changes).length === 0) return ok(user);
  const updated = await updateUserRow(transaction, { userId: user.id, changes });
  if (!updated.isOk) return updated;
  await emitUserChangeEvents(context, { transaction, user: updated.value, changes });
  return ok(updated.value);
}
