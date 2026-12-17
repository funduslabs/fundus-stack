import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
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
 */
export async function updateUserPreferences(
  context: RequestContext,
  input: UpdateUserPreferencesInput,
): Promise<User | undefined> {
  const { transaction } = input;
  const user = await lockUser(transaction, { userId: input.userId });
  if (user === undefined || user.deletedAt !== null) return undefined;
  assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toUserResource(context, user)) });
  const changes: UserChanges = {
    ...(input.preferences.locale === undefined || input.preferences.locale === user.locale
      ? {}
      : { locale: input.preferences.locale }),
    ...(input.preferences.theme === undefined || input.preferences.theme === user.theme
      ? {}
      : { theme: input.preferences.theme }),
  };
  if (Object.keys(changes).length === 0) return user;
  const updated = await updateUserRow(transaction, { userId: user.id, changes });
  await emitUserChangeEvents(context, { transaction, user: updated, changes });
  return updated;
}
