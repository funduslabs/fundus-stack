import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { zedTokenTableOf } from "./zedTokenTableOf.ts";

/** The relations that only link a new resource to its tenant and to itself. */
const RESOURCE_LINKS = ["tenant", "self"] as const;

/**
 * Whether a relationship write can change a right beyond the resource it
 * creates: everything but the `tenant` and `self` links a new user, team,
 * service account or role gets, such as memberships, roles, grants, the
 * hierarchy of teams and every delete. Such a change raises the tenant's
 * `authz_generation`, so no older stored ZedToken is used again.
 *
 * @param updates - The updates of the write.
 * @returns Whether the write is a membership change.
 */
export function isMembershipChange(updates: readonly IRelationshipUpdate[]): boolean {
  return updates.some(
    (update) =>
      update.operation === "delete" ||
      !RESOURCE_LINKS.some((relation) => relation === update.relationship.relation) ||
      zedTokenTableOf(update.relationship.resource.type) === undefined,
  );
}
