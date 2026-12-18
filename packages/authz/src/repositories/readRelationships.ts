import { type IResult, ok } from "@fundusstack/core";
import type { ReadRelationshipsInput } from "../interfaces/ReadRelationshipsInput.ts";
import type { ReadRelationshipsLine } from "../interfaces/ReadRelationshipsLine.ts";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { StoredRelationship } from "../interfaces/StoredRelationship.ts";
import { streamSpiceDb } from "./streamSpiceDb.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";

/**
 * Reads every relationship the filter selects (SpiceDB
 * `ReadRelationships`), for the authorisation API's relationship list.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The filter and consistency.
 * @returns The relationships, or the `SpiceDbError` of the call.
 */
export async function readRelationships(
  context: SpiceDbContext,
  input: ReadRelationshipsInput,
): Promise<IResult<StoredRelationship[], SpiceDbError>> {
  const { filter } = input;
  const subject = filter.subject;
  const results = await streamSpiceDb<NonNullable<ReadRelationshipsLine["result"]>>(context, {
    path: "/v1/relationships/read",
    body: {
      consistency: toApiConsistency(input.consistency),
      relationshipFilter: {
        ...(filter.resourceType === undefined ? {} : { resourceType: filter.resourceType }),
        ...(filter.resourceId === undefined ? {} : { optionalResourceId: filter.resourceId }),
        ...(filter.resourceIdPrefix === undefined
          ? {}
          : { optionalResourceIdPrefix: filter.resourceIdPrefix }),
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
  if (!results.isOk) return results;
  return ok(
    results.value.map(({ relationship }): StoredRelationship => {
      const relation = relationship.subject.optionalRelation;
      return {
        resource: { type: relationship.resource.objectType, id: relationship.resource.objectId },
        relation: relationship.relation,
        subject: {
          type: relationship.subject.object.objectType,
          id: relationship.subject.object.objectId,
          ...(relation === undefined || relation === "" ? {} : { relation }),
        },
        ...(relationship.optionalExpiresAt ? { expiresAt: relationship.optionalExpiresAt } : {}),
      };
    }),
  );
}
