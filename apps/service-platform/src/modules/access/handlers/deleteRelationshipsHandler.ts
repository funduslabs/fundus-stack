import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteProductRelationships } from "../services/deleteProductRelationships.ts";

/**
 * `DELETE /authz/relationships`: deletes a product's relationships of its
 * tenant by filter, answered with the ZedToken of the write.
 */
export const deleteRelationshipsHandler: OperationHandler<"deleteRelationships"> = async (
  context,
  input,
) => ({
  status: 204,
  headers: { "fundus-zedtoken": await deleteProductRelationships(context, { query: input.query }) },
});
