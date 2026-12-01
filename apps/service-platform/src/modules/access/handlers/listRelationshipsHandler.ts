import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toListLinks } from "../mappers/toListLinks.ts";
import { toRelationshipDocument } from "../mappers/toRelationshipDocument.ts";
import { listTenantRelationships } from "../services/listTenantRelationships.ts";

/**
 * `GET /authz/relationships`: relationships of the organization (plain JSON).
 */
export const listRelationshipsHandler: OperationHandler<"listRelationships"> = async (context, input) => {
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
};
