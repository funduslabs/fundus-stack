import { type IResult, ok } from "@fundusstack/core";
import { createResourceDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toEventResource } from "./toEventResource.ts";
import { publishEvent } from "./publishEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateEventRequest } from "../interfaces/CreateEventRequest.ts";

/**
 * `POST /events`: a service delivers an event; `201` the first time, `200`
 * for a retry of the same event.
 */
export async function createEventHandler(
  context: RequestContext,
  input: CreateEventRequest,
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
