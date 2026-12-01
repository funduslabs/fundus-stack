import type { OperationResult } from "@fundusstack/server";
import { deleteProductRelationships } from "../services/deleteProductRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteRelationshipsRequest } from "../interfaces/DeleteRelationshipsRequest.ts";

/**
 * `DELETE /authz/relationships`: deletes a product's relationships of its
 * tenant by filter, answered with the ZedToken of the write.
 */
export async function deleteRelationshipsHandler(
  context: RequestContext,
  input: DeleteRelationshipsRequest,
): Promise<OperationResult> {
  return {
    status: 204,
    headers: { "fundus-zedtoken": await deleteProductRelationships(context, { query: input.query }) },
  };
}
