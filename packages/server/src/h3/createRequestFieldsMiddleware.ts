import type { Middleware } from "h3";
import { createRequestFields } from "../createRequestFields.ts";
import { setRequestHeaders } from "../requests/setRequestHeaders.ts";
import { startRequestSpan } from "../telemetry/startRequestSpan.ts";
import type { RequestFieldsMiddlewareInput } from "./interfaces/RequestFieldsMiddlewareInput.ts";
import type { RequestState } from "./interfaces/RequestState.ts";
import { requestStateKey } from "./requestStateKey.ts";
import { runMeasured } from "./runMeasured.ts";

/**
 * Creates the first Nitro middleware of a service: it creates the request
 * fields (request id and trace context from the headers, a logger that
 * carries both, arrival time, client address), keeps them on the event,
 * and returns `X-Request-Id` and `traceresponse` on the response. Error
 * responses get both from the error handler. With telemetry in the
 * application context, the request runs in a server span whose ids are
 * the trace context, and its duration is recorded per operation.
 */
export function createRequestFieldsMiddleware(input: RequestFieldsMiddlewareInput): Middleware {
  return async (event, next) => {
    const application = input.applicationOf(event);
    const telemetry = application.telemetry;
    const requestSpan = telemetry === undefined ? undefined : startRequestSpan(telemetry, event.req);
    const fields = createRequestFields(application, event.req, requestSpan?.trace);
    const state: RequestState = { fields };
    event.context[requestStateKey] = state;
    const result =
      telemetry === undefined || requestSpan === undefined
        ? await next()
        : await runMeasured({ event, next, state, telemetry, requestSpan });
    setRequestHeaders(event.res.headers, fields);
    setRequestHeaders(event.res.errHeaders, fields);
    return result;
  };
}
