import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeletionEventType } from "../interfaces/IDeletionEventType.ts";
import { toDeletionConfirmationResource } from "./toDeletionConfirmationResource.ts";
import { confirmDeletion } from "./confirmDeletion.ts";

/**
 * `POST /deletion-confirmations`: a service confirms that it has deleted the
 * data of a tenant, after `platform.tenant.purge_due` or
 * `platform.product.purge_due`; `201` the first time, `200` for a repetition.
 * The body only names what is confirmed; who confirms comes from the
 * credential.
 *
 * @param context - The request context.
 * @param eventType - The event whose deletion the service confirms.
 * @returns The response, or why the confirmation is refused.
 */
export async function createDeletionConfirmationHandler(
  context: IRequestContext,
  eventType: IDeletionEventType,
): Promise<IResult<IOperationResult, IRequestError>> {
  const result = await confirmDeletion(context, eventType);
  if (!result.isOk) return result;
  return ok({
    status: result.value.kind === "recorded" ? 201 : 200,
    document: createResourceDocument({
      resource: toDeletionConfirmationResource(eventType, result.value.confirmation),
    }),
  });
}
