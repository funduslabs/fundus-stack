import { err, type IResult, ok } from "@fundusstack/core";
import type { FakeDeletionEventType } from "../interfaces/FakeDeletionEventType.ts";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { authenticateService } from "../services/authenticateService.ts";
import { deletionConfirmationResource } from "../services/deletionConfirmationResource.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/deletion-confirmations/{eventType}`: the confirmation
 * the fake platform waits for, or has, from the product in the organisation;
 * `404` when no such deletion runs.
 */
export async function getDeletionConfirmation(
  input: FakeRequest,
  eventType: FakeDeletionEventType,
): Promise<IResult<void, FakeError>> {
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
