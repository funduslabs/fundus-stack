import type { StoredRelationship } from "@fundusstack/authz";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * A relationship as the authorisation API shows it: `resource`,
 * `relation`, `subject` as strings and `expiresAt` when it expires.
 */
export function toRelationshipObject(relationship: StoredRelationship): Record<string, string> {
  return {
    resource: formatSubjectReference(relationship.resource),
    relation: relationship.relation,
    subject: formatSubjectReference(relationship.subject),
    ...(relationship.expiresAt === undefined ? {} : { expiresAt: relationship.expiresAt }),
  };
}
