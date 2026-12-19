import type { IRelationship } from "@fundusstack/authz";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";

/**
 * The relationships that make a user or service account a member of its
 * organisation in the base schema: `tenant#member`, its own `tenant` and
 * `self`.
 */
export function fakeTenantRelationships(principal: IFakePrincipal): IRelationship[] {
  const subject = { type: principal.type, id: principal.id };
  const tenant = { type: "tenant", id: principal.tenantId };
  return [
    { resource: tenant, relation: "member", subject },
    { resource: subject, relation: "tenant", subject: tenant },
    { resource: subject, relation: "self", subject },
  ];
}
