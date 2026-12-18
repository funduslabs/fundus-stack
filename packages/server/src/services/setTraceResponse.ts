import type { IRequestFields } from "../interfaces/IRequestFields.ts";
import { formatTraceparent } from "./formatTraceparent.ts";

/**
 * Sets the trace context of the request as `traceresponse` on response
 * headers, so callers can quote its trace id.
 */
export function setTraceResponse(headers: Headers, fields: Pick<IRequestFields, "trace">): void {
  headers.set("traceresponse", formatTraceparent(fields.trace));
}
