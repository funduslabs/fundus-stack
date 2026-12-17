import type { User } from "../../../interfaces/User.ts";
import type { UserChanges } from "../interfaces/UserChanges.ts";

/** Attributes a connector maintains on the users it manages. */
const MAINTAINED = ["displayName", "status", "externalId"] as const;

/**
 * The first attribute a change sets that the connector of a managed user
 * maintains, unless the same change releases the user (`managedBy: null`).
 */
export function lockedFieldOf(user: User, changes: UserChanges): string | undefined {
  if (user.managedBy === null || changes.managedBy === null) return undefined;
  return MAINTAINED.find((name) => changes[name] !== undefined);
}
