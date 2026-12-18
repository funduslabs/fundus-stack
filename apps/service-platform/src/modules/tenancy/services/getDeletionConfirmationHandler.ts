import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetDeletionConfirmationRequest } from "../interfaces/GetDeletionConfirmationRequest.ts";
import { toDeletionConfirmationResource } from "./toDeletionConfirmationResource.ts";
import { readDeletionConfirmation } from "./readDeletionConfirmation.ts";

/**
 * `GET /deletion-confirmations/{id}`: whether the platform waits for
 * the calling service to delete data of its tenant.
 *
 * @param context - The request context.
 * @param input - The path and query of the request.
 * @returns The response, or why there is no such deletion.
 */
export async function getDeletionConfirmationHandler(
  context: RequestContext,
  input: GetDeletionConfirmationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { id: eventType } = input.path;
  const confirmation = await readDeletionConfirmation(context, eventType);
  if (!confirmation.isOk) return confirmation;
  return ok(
    createResourceResult({
      status: 200,
      resource: toDeletionConfirmationResource(eventType, confirmation.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
