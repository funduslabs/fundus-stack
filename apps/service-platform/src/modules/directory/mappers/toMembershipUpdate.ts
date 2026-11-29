import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { User } from "../interfaces/User.ts";

/**
 * The change of a user's tenant membership for its status: an active user
 * is a member (every permission needs it), a deactivated one is not.
 * Ownership stays, so a reactivated owner is an owner again.
 */
export function toMembershipUpdate(user: User): RelationshipUpdate {
  return {
    operation: user.status === "active" ? "touch" : "delete",
    relationship: {
      resource: { type: "tenant", id: user.tenantId },
      relation: "member",
      subject: { type: "user", id: user.id },
    },
  };
}
