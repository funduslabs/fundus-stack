import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeletionEventType } from "../interfaces/DeletionEventType.ts";
import { toDeletionConfirmationResource } from "../mappers/toDeletionConfirmationResource.ts";
import { confirmDeletion } from "../services/confirmDeletion.ts";

/**
 * `POST /deletion-confirmations`: a service confirms that it has deleted the
 * data of a tenant, after `platform.tenant.purge_due` or
 * `platform.product.purge_due`; `201` the first time, `200` for a repetition.
 * The body only names what is confirmed; who confirms comes from the
 * credential.
 */
export async function createDeletionConfirmationHandler(
  context: RequestContext,
  eventType: DeletionEventType,
): Promise<OperationResult> {
  const result = await confirmDeletion(context, eventType);
  return {
    status: result.kind === "recorded" ? 201 : 200,
    document: createResourceDocument({
      resource: toDeletionConfirmationResource(eventType, result.confirmation),
    }),
  };
}
