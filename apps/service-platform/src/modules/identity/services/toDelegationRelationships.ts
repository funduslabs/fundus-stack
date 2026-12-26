import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IDelegation } from "../interfaces/IDelegation.ts";

/**
 * The relationships of a delegation (policy § 9.8 (4)): its tenant, the
 * user as `delegator`, the service account of the service as `delegate`,
 * which expires with the delegation, and the service account of every
 * receiver.
 *
 * @param delegation - The delegation whose user, service, receivers and expiry are written.
 * @returns The `touch` updates for SpiceDB.
 */
export function toDelegationRelationships(delegation: IDelegation): IRelationshipUpdate[] {
  const resource = { type: "delegation", id: delegation.id };
  const touch = (
    relation: string,
    subject: { type: string; id: string },
    expiresAt?: Date,
  ): IRelationshipUpdate => ({
    operation: "touch",
    relationship: {
      resource,
      relation,
      subject,
      ...(expiresAt === undefined ? {} : { expiresAt: expiresAt.toISOString() }),
    },
  });
  return [
    touch("tenant", { type: "tenant", id: delegation.tenantId }),
    touch("delegator", { type: "user", id: delegation.userId }),
    touch("delegate", { type: "service_account", id: delegation.service }, delegation.expiresAt),
    ...delegation.receivers.map((receiver) => touch("receiver", { type: "service_account", id: receiver })),
  ];
}
