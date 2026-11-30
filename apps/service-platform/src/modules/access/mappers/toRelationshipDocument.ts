import type { StoredRelationship } from "../../../shared/clients/spicedb/index.ts";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * A relationship as the authorisation API shows it (plain JSON).
 */
export function toRelationshipDocument(relationship: StoredRelationship): Record<string, string> {
  return {
    resource: formatSubjectReference(relationship.resource),
    relation: relationship.relation,
    subject: formatSubjectReference(relationship.subject),
    ...(relationship.expiresAt === undefined ? {} : { expiresAt: relationship.expiresAt }),
  };
}
