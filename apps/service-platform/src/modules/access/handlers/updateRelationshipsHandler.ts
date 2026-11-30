import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { refuseRelationshipChange } from "../services/refuseRelationshipChange.ts";

/**
 * `PATCH /authz/relationships`: atomic relationship changes of a product
 * in its own namespace; refused for every other principal.
 */
export const updateRelationshipsHandler: OperationHandler<"updateRelationships"> = async (context) =>
  refuseRelationshipChange(context);
