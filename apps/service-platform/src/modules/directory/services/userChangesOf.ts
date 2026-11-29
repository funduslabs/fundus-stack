import type { UpdateUserInput } from "../interfaces/UpdateUserInput.ts";
import type { User } from "../interfaces/User.ts";
import type { UserChanges } from "../interfaces/UserChanges.ts";

/** The attributes of `PATCH /organization/users/{id}`. */
type UserAttributes = UpdateUserInput["document"]["data"]["attributes"];

/** Attributes an admin can change, in the order they are checked. */
const CHANGEABLE = ["displayName", "locale", "status", "breakGlass", "externalId", "managedBy"] as const;

/**
 * What a `PATCH` document changes in a user: only the attributes whose
 * value differs.
 */
export function userChangesOf(user: User, attributes: UserAttributes): UserChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== user[name]) changes[name] = value;
  }
  return changes as UserChanges;
}
