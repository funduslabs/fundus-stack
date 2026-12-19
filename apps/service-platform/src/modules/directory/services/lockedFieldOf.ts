import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserChanges } from "../interfaces/IUserChanges.ts";

/** Attributes a connector maintains on the users it manages. */
const MAINTAINED = ["displayName", "status", "externalId"] as const;

/**
 * The first attribute a change sets that the connector of a managed user
 * maintains, unless the same change releases the user (`managedBy: null`).
 *
 * @param user - The user as stored, whose `managedBy` names its connector.
 * @param changes - The attributes the change sets.
 * @returns The name of the attribute, or `undefined` when the change is allowed.
 */
export function lockedFieldOf(user: IUser, changes: IUserChanges): string | undefined {
  if (user.managedBy === null || changes.managedBy === null) return undefined;
  return MAINTAINED.find((name) => changes[name] !== undefined);
}
