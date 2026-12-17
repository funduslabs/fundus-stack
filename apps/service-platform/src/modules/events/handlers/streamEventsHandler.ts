import type { OperationResult } from "@fundusstack/server";
import { openEventStream } from "../services/openEventStream.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { StreamEventsRequest } from "../interfaces/StreamEventsRequest.ts";

/**
 * `GET /events`: the realtime events of the principal as server-sent
 * events, until the client disconnects.
 */
export async function streamEventsHandler(
  context: RequestContext,
  input: StreamEventsRequest,
): Promise<OperationResult> {
  return {
    status: 200,
    stream: await openEventStream(context, {
      types: input.query.types,
      isCredentialOpen: input.isCredentialOpen,
    }),
  };
}
