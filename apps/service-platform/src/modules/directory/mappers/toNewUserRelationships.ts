import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { User } from "../interfaces/User.ts";

/**
 * The SpiceDB relationships of a new user: its tenant, itself (a user may
 * always see itself), membership of the tenant, and ownership when the
 * user joins as an owner.
 */
export function toNewUserRelationships(user: User, roles: readonly string[]): RelationshipUpdate[] {
  const userObject = { type: "user", id: user.id };
  const tenantObject = { type: "tenant", id: user.tenantId };
  return [
    { operation: "touch", relationship: { resource: userObject, relation: "tenant", subject: tenantObject } },
    { operation: "touch", relationship: { resource: userObject, relation: "self", subject: userObject } },
    { operation: "touch", relationship: { resource: tenantObject, relation: "member", subject: userObject } },
    ...(roles.includes("owner")
      ? [
          {
            operation: "touch" as const,
            relationship: { resource: tenantObject, relation: "owner", subject: userObject },
          },
        ]
      : []),
  ];
}
