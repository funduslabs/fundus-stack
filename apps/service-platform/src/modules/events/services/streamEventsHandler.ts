import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { openEventStream } from "./openEventStream.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IStreamEventsRequest } from "../interfaces/IStreamEventsRequest.ts";

/**
 * `GET /events`: the realtime events of the principal as server-sent
 * events, until the client disconnects.
 *
 * @param context - The context of the request, with the principal the stream is for.
 * @param input - The validated request: the event types to stream and whether the credential is still open.
 * @returns `200` with the open stream, or the error that kept it from opening.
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
