import type { StoredRelationship } from "@fundusstack/authz";
import type { JsonApiResource } from "@fundusstack/server";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * Turns a stored relationship into its `relationships` resource. SpiceDB
 * alone identifies a relationship, so the id is that identifier,
 * `<resource>#<relation>@<subject>` (policy 08 § 8.7 (1)).
 */
export function toRelationshipResource(relationship: StoredRelationship): JsonApiResource {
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
