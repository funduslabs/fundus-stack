import type { DeleteRelationshipsInput } from "./interfaces/DeleteRelationshipsInput.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { ZedTokenResponse } from "./interfaces/ZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Deletes every relationship the filter selects and returns the ZedToken of
 * the delete. Like writes, deletes go through the outbox
 * (`enqueueRelationshipDelete`).
 */
export async function deleteRelationships(
  context: SpiceDbContext,
  input: DeleteRelationshipsInput,
): Promise<string> {
  const { filter } = input;
  const subject = filter.subject;
  const response = await postSpiceDb<{ readonly deletedAt: ZedTokenResponse }>(context, {
    path: "/v1/relationships/delete",
    body: {
      relationshipFilter: {
        resourceType: filter.resourceType,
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
  return response.deletedAt.token;
}
