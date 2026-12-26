import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * Turns a stored relationship into its `relationships` resource. SpiceDB
 * alone identifies a relationship, so the id is that identifier,
 * `<resource>#<relation>@<subject>` (policy 08 § 8.7 (1)).
 *
 * @param relationship - The relationship as SpiceDB returned it, with its expiry if it has one.
 * @returns The resource with the resource, relation, subject and `expiresAt` as attributes.
 */
export function toRelationshipResource(relationship: IRelationship): IJsonApiResource {
  const resource = formatSubjectReference(relationship.resource);
  const subject = formatSubjectReference(relationship.subject);
  return {
    type: "relationships",
    id: `${resource}#${relationship.relation}@${subject}`,
    attributes: {
      resource,
      relation: relationship.relation,
      subject,
      ...(relationship.expiresAt === undefined ? {} : { expiresAt: relationship.expiresAt }),
    },
  };
}
