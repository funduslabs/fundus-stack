import type { Middleware } from "h3";
import { createRequestFields } from "../createRequestFields.ts";
import { setRequestHeaders } from "../requests/setRequestHeaders.ts";
import type { RequestFieldsMiddlewareInput } from "./interfaces/RequestFieldsMiddlewareInput.ts";
import type { RequestState } from "./interfaces/RequestState.ts";
import { requestStateKey } from "./requestStateKey.ts";

/**
 * Creates the first Nitro middleware of a service: it creates the request
 * fields (request id and trace context from the headers, a logger that
 * carries both, arrival time, client address), keeps them on the event,
 * and returns `X-Request-Id` and `traceresponse` on the response. Error
 * responses get both from the error handler.
 */
export function createRequestFieldsMiddleware(input: RequestFieldsMiddlewareInput): Middleware {
  return async (event, next) => {
    const fields = createRequestFields(input.applicationOf(event), event.req);
    const state: RequestState = { fields };
    event.context[requestStateKey] = state;
    const result = await next();
    setRequestHeaders(event.res.headers, fields);
    setRequestHeaders(event.res.errHeaders, fields);
    return result;
  };
}
