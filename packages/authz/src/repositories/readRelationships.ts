import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IReadRelationshipsArgs } from "../interfaces/IReadRelationshipsArgs.ts";
import type { IReadRelationshipsFilter } from "../interfaces/IReadRelationshipsFilter.ts";
import type { IReadRelationshipsLine } from "../interfaces/IReadRelationshipsLine.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { IRelationship } from "../interfaces/IRelationship.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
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
  context: ISpiceDbContext,
  input: IReadRelationshipsArgs,
): Promise<IResult<IRelationship[], ISpiceDbError>> {
  const results = await streamSpiceDb<NonNullable<IReadRelationshipsLine["result"]>>(context, {
    path: "/v1/relationships/read",
    body: {
      consistency: toApiConsistency(input.consistency),
      relationshipFilter: relationshipFilterOf(input.filter),
    },
  });
  if (!results.isOk) return results;
  return ok(results.value.map(toRelationship));
}

/** The `relationshipFilter` of the request, without the parts that are not set. */
function relationshipFilterOf(filter: IReadRelationshipsFilter): Record<string, unknown> {
  return {
    ...(filter.resourceType === undefined ? {} : { resourceType: filter.resourceType }),
    ...(filter.resourceId === undefined ? {} : { optionalResourceId: filter.resourceId }),
    ...(filter.resourceIdPrefix === undefined ? {} : { optionalResourceIdPrefix: filter.resourceIdPrefix }),
    ...(filter.relation === undefined ? {} : { optionalRelation: filter.relation }),
    ...(filter.subject === undefined ? {} : { optionalSubjectFilter: subjectFilterOf(filter.subject) }),
  };
}

/** The `optionalSubjectFilter` of the request. */
function subjectFilterOf(subject: NonNullable<IReadRelationshipsFilter["subject"]>): Record<string, unknown> {
  return {
    subjectType: subject.type,
    ...(subject.id === undefined ? {} : { optionalSubjectId: subject.id }),
    ...(subject.relation === undefined ? {} : { optionalRelation: { relation: subject.relation } }),
  };
}

/** A relationship of the answer. */
function toRelationship({ relationship }: NonNullable<IReadRelationshipsLine["result"]>): IRelationship {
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
}
