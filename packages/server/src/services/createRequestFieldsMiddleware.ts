import type { Middleware } from "h3";
import { createRequestFields } from "./createRequestFields.ts";
import { setRequestHeaders } from "./setRequestHeaders.ts";
import { startRequestSpan } from "./startRequestSpan.ts";
import type { ICreateRequestFieldsMiddlewareArgs } from "../interfaces/ICreateRequestFieldsMiddlewareArgs.ts";
import type { IRequestState } from "../interfaces/IRequestState.ts";
import { REQUEST_STATE_KEY } from "../constants/REQUEST_STATE_KEY.ts";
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
export function createRequestFieldsMiddleware(input: ICreateRequestFieldsMiddlewareArgs): Middleware {
  return async (event, next) => {
    const application = input.applicationOf(event);
    const telemetry = application.telemetry;
    const requestSpan = telemetry === undefined ? undefined : startRequestSpan(telemetry, event.req);
    const fields = createRequestFields(application, event.req, requestSpan?.trace);
    const state: IRequestState = { fields };
    event.context[REQUEST_STATE_KEY] = state;
    const result =
      telemetry === undefined || requestSpan === undefined
        ? await next()
        : await runMeasured({ event, next, telemetry, requestSpan });
    setRequestHeaders(event.res.headers, fields);
    setRequestHeaders(event.res.errHeaders, fields);
    return result;
  };
}
