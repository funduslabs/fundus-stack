import type { IRequestFields } from "../interfaces/IRequestFields.ts";
import { formatTraceparent } from "./formatTraceparent.ts";

/**
 * Sets the trace context of the request as `traceresponse` on response
 * headers, so callers can quote its trace id.
 *
 * @param headers - The headers of the response, changed in place.
 * @param fields - The request fields, whose trace context is written.
 */
export function setTraceResponse(headers: Headers, fields: Pick<IRequestFields, "trace">): void {
  headers.set("traceresponse", formatTraceparent(fields.trace));
}
