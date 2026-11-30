import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import { toServiceAccountMembershipUpdate } from "./toServiceAccountMembershipUpdate.ts";

/**
 * The SpiceDB relationships of a new service account: its tenant, itself
 * (it may always see itself) and, when active, its tenant membership.
 */
export function toNewServiceAccountRelationships(serviceAccount: ServiceAccount): RelationshipUpdate[] {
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
