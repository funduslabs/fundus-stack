import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { openEventStream } from "./openEventStream.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IStreamEventsRequest } from "../interfaces/IStreamEventsRequest.ts";

/**
 * `GET /events`: the realtime events of the principal as server-sent
 * events, until the client disconnects.
 */
export async function streamEventsHandler(
  context: IRequestContext,
  input: IStreamEventsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const stream = await openEventStream(context, {
    types: input.query.types,
    isCredentialOpen: input.isCredentialOpen,
  });
  return stream.isOk ? ok({ status: 200, stream: stream.value }) : stream;
}
