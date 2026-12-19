import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserChanges } from "../interfaces/IUserChanges.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";

/** Attributes an admin can change, in the order they are checked. */
const CHANGEABLE = ["displayName", "locale", "status", "isBreakGlass", "externalId", "managedBy"] as const;

/**
 * What a `PATCH` document changes in a user: only the attributes whose
 * value differs.
 *
 * @param user - The user as stored.
 * @param attributes - The attributes of the `PATCH` document.
 * @returns The changed attributes; empty when nothing differs.
 */
export function userChangesOf(user: IUser, attributes: IUserAttributes): IUserChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== user[name]) changes[name] = value;
  }
  return changes;
}
