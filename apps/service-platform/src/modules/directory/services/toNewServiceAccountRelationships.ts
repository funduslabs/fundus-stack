import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { toServiceAccountMembershipUpdate } from "./toServiceAccountMembershipUpdate.ts";

/**
 * The SpiceDB relationships of a new service account: its tenant, itself
 * (it may always see itself) and, when active, its tenant membership.
 *
 * @param serviceAccount - The service account just inserted.
 * @returns The relationships to write.
 */
export function toNewServiceAccountRelationships(serviceAccount: IServiceAccount): IRelationshipUpdate[] {
  const resource = { type: "service_account", id: serviceAccount.id };
  return [
    {
      operation: "touch",
      relationship: {
        resource,
        relation: "tenant",
        subject: { type: "tenant", id: serviceAccount.tenantId },
      },
    },
    { operation: "touch", relationship: { resource, relation: "self", subject: resource } },
    ...(serviceAccount.status === "active" ? [toServiceAccountMembershipUpdate(serviceAccount)] : []),
  ];
}
