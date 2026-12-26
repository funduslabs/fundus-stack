import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import { formatSubjectReference } from "./formatSubjectReference.ts";

/**
 * Writes a relationship as `<resource>#<relation>@<subject>`, its sort key and cursor.
 *
 * @param relationship - The relationship to write, with its resource, relation and subject.
 * @returns The relationship as text, e.g. `notes/notebook:1#owner@user:2`.
 */
export function formatRelationship(relationship: IRelationship): string {
  return `${formatSubjectReference(relationship.resource)}#${relationship.relation}@${formatSubjectReference(relationship.subject)}`;
}
