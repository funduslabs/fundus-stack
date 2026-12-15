import type { Relationship } from "@fundusstack/authz";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * Writes a relationship as `<resource>#<relation>@<subject>`, its sort key and cursor.
 */
export function formatRelationship(relationship: Relationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
