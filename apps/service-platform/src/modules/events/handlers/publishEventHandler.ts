import { createResourceDocument, type OperationResult } from "@fundusstack/server";
import { toEventResource } from "../mappers/toEventResource.ts";
import { publishEvent } from "../services/publishEvent.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { PublishEventRequest } from "../interfaces/PublishEventRequest.ts";

/**
 * `POST /events`: a service delivers an event; `201` the first time, `200`
 * for a retry of the same event.
 */
export async function publishEventHandler(
  context: RequestContext,
  input: PublishEventRequest,
): Promise<OperationResult> {
  const intake = await publishEvent(context, {
    document: input.body,
    idempotencyKey: input.headers["idempotency-key"],
  });
  return {
    status: intake.kind === "accepted" ? 201 : 200,
    document: createResourceDocument({ resource: toEventResource(intake.event) }),
  };
}
