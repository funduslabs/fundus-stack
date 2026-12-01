import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { openEventStream } from "../services/openEventStream.ts";

/**
 * `GET /events`: the realtime events of the principal as server-sent
 * events, until the client disconnects.
 */
export const streamEventsHandler: OperationHandler<"streamEvents"> = async (context, input) => ({
  status: 200,
  stream: await openEventStream(context, { types: input.query.types }),
});
