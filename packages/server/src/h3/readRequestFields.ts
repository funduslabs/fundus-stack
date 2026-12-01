import type { H3Event } from "h3";
import type { RequestFields } from "../interfaces/RequestFields.ts";
import { readRequestState } from "./readRequestState.ts";

/**
 * The request fields (request id, trace context, logger, arrival time,
 * client address) of an event, created by the request fields middleware.
 */
export function readRequestFields(event: H3Event): RequestFields {
  return readRequestState(event).fields;
}
