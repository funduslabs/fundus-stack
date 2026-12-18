import { type IResult, ok } from "@fundusstack/core";
import { createResourceDocument, type OperationResult, type RequestError } from "@fundusstack/server";
import { toEventResource } from "./toEventResource.ts";
import { publishEvent } from "./publishEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { PublishEventRequest } from "../interfaces/PublishEventRequest.ts";

/**
 * `POST /events`: a service delivers an event; `201` the first time, `200`
 * for a retry of the same event.
 */
export async function publishEventHandler(
  context: RequestContext,
  input: PublishEventRequest,
): Promise<IResult<OperationResult, RequestError>> {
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
