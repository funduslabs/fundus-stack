import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeDeletionEventType } from "../interfaces/IFakeDeletionEventType.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authenticateService } from "./authenticateService.ts";
import { deletionConfirmationResource } from "./deletionConfirmationResource.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/deletion-confirmations/{id}`: the confirmation
 * the fake platform waits for, or has, from the product in the organisation;
 * `404` when no such deletion runs.
 *
 * @param input - The service's request, the response to write and the fake platform's state.
 * @param eventType - The deletion event whose confirmation is asked for, taken from the path.
 * @returns Nothing once the `200` is written, or the error to answer (`401`, `not_found`).
 */
export async function getDeletionConfirmation(
  input: IFakeRequest,
  eventType: IFakeDeletionEventType,
): Promise<IResult<void, IFakeError>> {
  const authenticated = await authenticateService(input);
  if (!authenticated.isOk) return authenticated;
  const deletion = authenticated.value.deletions.get(eventType);
  if (deletion === undefined) {
    return err({ code: "not_found", detail: "No such deletion is waiting for the service." });
  }
  sendJson(input.response, {
    status: 200,
    body: { data: deletionConfirmationResource(input.state.manifest.slug, eventType, deletion) },
  });
  return ok(undefined);
}
