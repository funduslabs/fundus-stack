import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { refuseRelationshipChange } from "../services/refuseRelationshipChange.ts";

/**
 * `DELETE /authz/relationships`: deletes a product's relationships by
 * filter; refused for every other principal.
 */
export const deleteRelationshipsHandler: OperationHandler<"deleteRelationships"> = async (context) =>
  refuseRelationshipChange(context);
