import { type IResult, ok } from "@fundusstack/core";
import type { DeleteRelationshipsInput } from "../interfaces/DeleteRelationshipsInput.ts";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { ZedTokenResponse } from "../interfaces/ZedTokenResponse.ts";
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
  context: SpiceDbContext,
  input: DeleteRelationshipsInput,
): Promise<IResult<string, SpiceDbError>> {
  const { filter } = input;
  const subject = filter.subject;
  const response = await postSpiceDb<{ readonly deletedAt: ZedTokenResponse }>(context, {
    path: "/v1/relationships/delete",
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
