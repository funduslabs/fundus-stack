import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetDeletionConfirmationRequest } from "../interfaces/IGetDeletionConfirmationRequest.ts";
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
  context: IRequestContext,
  input: IGetDeletionConfirmationRequest,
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
