import type { IRequestFields } from "../interfaces/IRequestFields.ts";
import { formatTraceparent } from "./formatTraceparent.ts";

/**
 * Sets the request id as `X-Request-Id` and the trace context of the
 * request as `traceresponse` on response headers, so callers can quote them.
 */
export function setRequestHeaders(
  headers: Headers,
  fields: Pick<IRequestFields, "requestId" | "trace">,
): void {
  headers.set("x-request-id", fields.requestId);
  headers.set("traceresponse", formatTraceparent(fields.trace));
}
