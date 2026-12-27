import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toEventResource } from "./toEventResource.ts";
import { publishEvent } from "./publishEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateEventRequest } from "../interfaces/ICreateEventRequest.ts";

/**
 * `POST /events`: a service delivers an event; `201` the first time, `200`
 * for a retry of the same event.
 *
 * @param context - The context of the request, with the calling service and its tenant.
 * @param input - The validated request: the event document and its `Idempotency-Key`.
 * @returns The `events` resource with `201` or `200`, or the error of the intake.
 */
export async function createEventHandler(
  context: IRequestContext,
  input: ICreateEventRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const intake = await publishEvent(context, {
    document: input.body,
    idempotencyKey: input.headers["idempotency-key"],
  });
  if (!intake.isOk) return intake;
  return ok({
    status: intake.value.kind === "accepted" ? 201 : 200,
    document: createResourceDocument({ resource: toEventResource(intake.value.event) }),
  });
}
