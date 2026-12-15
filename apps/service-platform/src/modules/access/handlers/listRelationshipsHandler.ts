import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toRelationshipResource } from "../mappers/toRelationshipResource.ts";
import { listTenantRelationships } from "../services/listTenantRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListRelationshipsRequest } from "../interfaces/ListRelationshipsRequest.ts";

/**
 * `GET /authz/relationships`: a page of the relationships of the organization.
 */
export async function listRelationshipsHandler(
  context: RequestContext,
  input: ListRelationshipsRequest,
): Promise<OperationResult> {
  const consistency = input.headers["fundus-consistency"];
  const page = await listTenantRelationships(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((relationship) =>
        applySparseFieldsets({ resource: toRelationshipResource(relationship), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
