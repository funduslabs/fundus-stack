import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetDeletionConfirmationRequest } from "../interfaces/GetDeletionConfirmationRequest.ts";
import { toDeletionConfirmationResource } from "../mappers/toDeletionConfirmationResource.ts";
import { readDeletionConfirmation } from "../services/readDeletionConfirmation.ts";

/**
 * `GET /deletion-confirmations/{eventType}`: whether the platform waits for
 * the calling service to delete data of its tenant.
 */
export async function getDeletionConfirmationHandler(
  context: RequestContext,
  input: GetDeletionConfirmationRequest,
): Promise<OperationResult> {
  const { eventType } = input.path;
  const confirmation = await readDeletionConfirmation(context, eventType);
  return createResourceResult({
    status: 200,
    resource: toDeletionConfirmationResource(eventType, confirmation),
    fieldsets: parseFieldsets(input.query),
  });
}
