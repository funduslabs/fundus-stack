import { callSpiceDb } from "./callSpiceDb.ts";
import type { ReadRelationshipsInput } from "./interfaces/ReadRelationshipsInput.ts";
import type { ReadRelationshipsLine } from "./interfaces/ReadRelationshipsLine.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { StoredRelationship } from "./interfaces/StoredRelationship.ts";
import { toApiConsistency } from "./toApiConsistency.ts";

/**
 * Reads every relationship the filter selects (SpiceDB
 * `ReadRelationships`), for the authorisation API's relationship list.
 */
export async function readRelationships(
  context: SpiceDbContext,
  input: ReadRelationshipsInput,
): Promise<StoredRelationship[]> {
  const { filter } = input;
  const subject = filter.subject;
  const text = await callSpiceDb(context, {
    path: "/v1/relationships/read",
    body: {
      consistency: toApiConsistency(input.consistency),
      relationshipFilter: {
        ...(filter.resourceType === undefined ? {} : { resourceType: filter.resourceType }),
        ...(filter.resourceId === undefined ? {} : { optionalResourceId: filter.resourceId }),
        ...(filter.relation === undefined ? {} : { optionalRelation: filter.relation }),
        ...(subject === undefined
          ? {}
          : {
              optionalSubjectFilter: {
                subjectType: subject.type,
                ...(subject.id === undefined ? {} : { optionalSubjectId: subject.id }),
                ...(subject.relation === undefined
                  ? {}
                  : { optionalRelation: { relation: subject.relation } }),
              },
            }),
      },
    },
  });
  const lines = text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as ReadRelationshipsLine);
  return lines.flatMap((line): StoredRelationship[] => {
    if (line.error !== undefined) throw new Error(`SpiceDB read failed: ${line.error.message ?? ""}`);
    const relationship = line.result?.relationship;
    if (relationship === undefined) return [];
    const relation = relationship.subject.optionalRelation;
    return [
      {
        resource: { type: relationship.resource.objectType, id: relationship.resource.objectId },
        relation: relationship.relation,
        subject: {
          type: relationship.subject.object.objectType,
          id: relationship.subject.object.objectId,
          ...(relation === undefined || relation === "" ? {} : { relation }),
        },
        ...(relationship.optionalExpiresAt ? { expiresAt: relationship.optionalExpiresAt } : {}),
      },
    ];
  });
}
