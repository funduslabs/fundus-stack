import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * The change of a user's tenant membership for its status: an active user
 * is a member (every permission needs it), a deactivated one is not.
 * Ownership stays, so a reactivated owner is an owner again.
 *
 * @param user - The user with its new status.
 * @returns The `tenant#member` relationship, to write or to delete.
 */
export function toMembershipUpdate(user: IUser): IRelationshipUpdate {
  return {
    operation: user.status === "active" ? "touch" : "delete",
    relationship: {
      resource: { type: "tenant", id: user.tenantId },
      relation: "member",
      subject: { type: "user", id: user.id },
    },
  };
}
