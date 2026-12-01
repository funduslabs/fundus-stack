import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { writeProductRelationships } from "../services/writeProductRelationships.ts";

/**
 * `PATCH /authz/relationships`: atomic relationship changes of a product
 * in its own namespace and tenant, answered with the ZedToken of the write.
 */
export const updateRelationshipsHandler: OperationHandler<"updateRelationships"> = async (
  context,
  input,
) => ({
  status: 204,
  headers: { "fundus-zedtoken": await writeProductRelationships(context, { patch: input.body }) },
});
