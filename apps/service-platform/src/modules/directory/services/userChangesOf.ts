import type { IUpdateUserArgs } from "../interfaces/IUpdateUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserChanges } from "../interfaces/IUserChanges.ts";

/** The attributes of `PATCH /organization/users/{id}`. */
type IUserAttributes = IUpdateUserArgs["document"]["data"]["attributes"];

/** Attributes an admin can change, in the order they are checked. */
const CHANGEABLE = ["displayName", "locale", "status", "breakGlass", "externalId", "managedBy"] as const;

/**
 * What a `PATCH` document changes in a user: only the attributes whose
 * value differs.
 */
export function userChangesOf(user: IUser, attributes: IUserAttributes): IUserChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== user[name]) changes[name] = value;
  }
  return changes;
}
