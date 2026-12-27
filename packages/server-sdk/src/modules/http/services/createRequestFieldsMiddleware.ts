import type { H3EventContext, Middleware } from "h3";
import { createRequestFields } from "./createRequestFields.ts";
import { setTraceResponse } from "./setTraceResponse.ts";
import { startRequestSpan } from "./startRequestSpan.ts";
import type { ICreateRequestFieldsMiddlewareArgs } from "../interfaces/ICreateRequestFieldsMiddlewareArgs.ts";
import type { IRequestState } from "../interfaces/IRequestState.ts";
import { REQUEST_STATE_KEY } from "../constants/REQUEST_STATE_KEY.ts";
import { runMeasured } from "./runMeasured.ts";

/**
 * Creates the first Nitro middleware of a service: it creates the request
 * fields (trace context from `traceparent`, a logger that carries it,
 * arrival time, client address), keeps them on the event, and returns
 * `traceresponse` on the response. Error responses get it from the error
 * handler. With telemetry in the
 * application context, the request runs in a server span whose ids are
 * the trace context, and its duration is recorded per operation.
 *
 * @param input - How to reach the application context of the service.
 * @returns The Nitro middleware.
 */
export function createRequestFieldsMiddleware(input: ICreateRequestFieldsMiddlewareArgs): Middleware {
  return async (event, next) => {
    const application = input.applicationOf(event);
    const telemetry = application.telemetry;
    const requestSpan = telemetry === undefined ? undefined : startRequestSpan(telemetry, event.req);
    const fields = createRequestFields(application, event.req, requestSpan?.trace);
    const state: IRequestState = { fields };
    // h3 keeps the data of a request in the context of its event, which it hands out to be written.
    Object.assign(event.context, { [REQUEST_STATE_KEY]: state } satisfies H3EventContext);
    const result =
      telemetry === undefined || requestSpan === undefined
        ? await next()
        : await runMeasured({ event, next, telemetry, requestSpan });
    setTraceResponse(event.res.headers, fields);
    setTraceResponse(event.res.errHeaders, fields);
    return result;
  };
}
