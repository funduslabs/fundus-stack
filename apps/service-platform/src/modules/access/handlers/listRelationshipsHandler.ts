import type { OperationResult } from "@fundusstack/server";
import { toListLinks } from "../mappers/toListLinks.ts";
import { toRelationshipDocument } from "../mappers/toRelationshipDocument.ts";
import { listTenantRelationships } from "../services/listTenantRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListRelationshipsRequest } from "../interfaces/ListRelationshipsRequest.ts";

/**
 * `GET /authz/relationships`: relationships of the organization (plain JSON).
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
  return {
    status: 200,
    document: {
      relationships: page.items.map((relationship) => toRelationshipDocument(relationship)),
      links: toListLinks(context.url, page),
    },
  };
}
