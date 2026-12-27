import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";

/**
 * The change of a service account's tenant membership for its stored
 * status: an active account is a member (every permission needs it), a
 * suspended one is not. Its roles and permissions stay for a reactivation.
 *
 * @param serviceAccount - The service account with its stored status.
 * @returns The `tenant#member` relationship, to write or to delete.
 */
export function toServiceAccountMembershipUpdate(serviceAccount: IServiceAccount): IRelationshipUpdate {
  return {
    operation: serviceAccount.status === "active" ? "touch" : "delete",
    relationship: {
      resource: { type: "tenant", id: serviceAccount.tenantId },
      relation: "member",
      subject: { type: "service_account", id: serviceAccount.id },
    },
  };
}
