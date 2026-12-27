import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * A relationship as the authorisation API shows it: `resource`,
 * `relation`, `subject` as strings and `expiresAt` when it expires.
 *
 * @param relationship - The relationship as SpiceDB holds it.
 * @returns Its fields as strings, ready for a JSON:API attribute.
 */
export function toRelationshipObject(relationship: IRelationship): Record<string, string> {
  return {
    resource: formatSubjectReference(relationship.resource),
    relation: relationship.relation,
    subject: formatSubjectReference(relationship.subject),
    ...(relationship.expiresAt === undefined ? {} : { expiresAt: relationship.expiresAt }),
  };
}
