import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { toEventResource } from "../mappers/toEventResource.ts";
import { publishEvent } from "../services/publishEvent.ts";

/**
 * `POST /events`: a product delivers an event; `201` the first time, `200`
 * for a retry of the same event.
 */
export const publishEventHandler: OperationHandler<"publishEvent"> = async (context, input) => {
  const intake = await publishEvent(context, { document: input.body });
  return {
    status: intake.kind === "accepted" ? 201 : 200,
    document: createResourceDocument({ resource: toEventResource(intake.event) }),
  };
};
