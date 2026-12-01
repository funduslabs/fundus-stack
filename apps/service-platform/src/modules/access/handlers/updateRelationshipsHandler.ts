import type { OperationResult } from "@fundusstack/server";
import { writeProductRelationships } from "../services/writeProductRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateRelationshipsRequest } from "../interfaces/UpdateRelationshipsRequest.ts";

/**
 * `PATCH /authz/relationships`: atomic relationship changes of a product
 * in its own namespace and tenant, answered with the ZedToken of the write.
 */
export async function updateRelationshipsHandler(
  context: RequestContext,
  input: UpdateRelationshipsRequest,
): Promise<OperationResult> {
  return {
    status: 204,
    headers: { "fundus-zedtoken": await writeProductRelationships(context, { patch: input.body }) },
  };
}
