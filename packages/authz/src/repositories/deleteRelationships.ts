import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { SPICEDB_LONG_TIMEOUT_MS } from "../constants/SPICEDB_LONG_TIMEOUT_MS.ts";
import type { IRelationshipDeletion } from "../interfaces/IRelationshipDeletion.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { IZedTokenResponse } from "../interfaces/IZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Deletes every relationship the filter selects and returns the ZedToken of
 * the delete. Like writes, deletes go through the outbox
 * (`enqueueRelationshipDelete`).
 *
 * @param context - The connection to SpiceDB.
 * @param input - The filter.
 * @returns The ZedToken of the delete, or the `SpiceDbError` of the call.
 */
export async function deleteRelationships(
  context: ISpiceDbContext,
  input: IRelationshipDeletion,
): Promise<IResult<string, ISpiceDbError>> {
  const { filter } = input;
  const subject = filter.subject;
  const response = await postSpiceDb<{ readonly deletedAt: IZedTokenResponse }>(context, {
    path: "/v1/relationships/delete",
    timeoutMs: SPICEDB_LONG_TIMEOUT_MS,
    body: {
      relationshipFilter: {
        resourceType: filter.resourceType,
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
  return response.isOk ? ok(response.value.deletedAt.token) : response;
}
