import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * The SpiceDB relationships of a new user: its tenant, itself (a user may
 * always see itself) and membership of the tenant. Its roles follow as
 * assignments (access module).
 *
 * @param user - The user just inserted.
 * @returns The three relationships to write.
 */
export function toNewUserRelationships(user: IUser): IRelationshipUpdate[] {
  const userObject = { type: "user", id: user.id };
  const tenantObject = { type: "tenant", id: user.tenantId };
  return [
    { operation: "touch", relationship: { resource: userObject, relation: "tenant", subject: tenantObject } },
    { operation: "touch", relationship: { resource: userObject, relation: "self", subject: userObject } },
    { operation: "touch", relationship: { resource: tenantObject, relation: "member", subject: userObject } },
  ];
}
