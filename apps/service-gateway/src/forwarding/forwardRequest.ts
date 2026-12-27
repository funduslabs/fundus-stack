import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IncomingMessage } from "node:http";
import { formatTraceparent, limitIdleTime } from "@fundusstack/server-sdk/http";
import type { IForwardedRequest } from "./interfaces/IForwardedRequest.ts";
import type { IForwardRequestArgs } from "./interfaces/IForwardRequestArgs.ts";
import { isEventStream } from "./isEventStream.ts";
import { sendHeadersAtOnce } from "./sendHeadersAtOnce.ts";
import { sendRequest } from "./sendRequest.ts";
import { webStreamOf } from "../services/webStreamOf.ts";

/** Request headers the gateway does not pass on: hop-by-hop and those it sets itself. */
const DROPPED_REQUEST_HEADERS: readonly string[] = [
  "connection",
  "keep-alive",
  "proxy-authorization",
  "proxy-connection",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "content-length",
  "traceparent",
  "tracestate",
  "x-forwarded-for",
] as const;

/** Response headers the gateway does not pass back: hop-by-hop and what it sets itself. */
const DROPPED_RESPONSE_HEADERS: readonly string[] = [
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "traceresponse",
] as const;

/**
 * Forwards the request to a service: the same method, requested host, query and body,
 * the trace context of the gateway, and the address of the
 * client. Request and answer are streamed, not buffered (Streamable HTTP
 * and server-sent events). A service that cannot be reached is `502`
 * `bad_gateway`, one that sends no status and headers within
 * `durations.forwardTimeout` `504` `gateway_timeout`. A streamed answer has
 * no total limit; it is closed when the service stays silent for
 * `durations.forwardIdleTimeout`. A stream of server-sent events may be
 * silent between two events for long; its service sends keep-alive
 * comments instead, and the gateway closes it only after
 * `durations.eventStreamIdleTimeout` without them, when the service
 * hangs. A client that goes away cancels the request to the service.
 *
 * It uses `node:http` rather than `fetch`, which does not let the gateway
 * keep the `Host` of the client for `service-platform`, and passes the
 * encoding of the answer on as it is. With `gateway.tls` every request goes
 * over mutual TLS (`input.transport`) and an `http:` base is `502`.
 *
 * @param input - The request, the service it goes to, the transport and the headers to set or withhold.
 * @returns The answer of the service; throws `499`, `502` or `504` when there is none.
 */
export async function forwardRequest(input: IForwardRequestArgs): Promise<Response> {
  const headers = requestHeadersOf(input);
  const method = input.method ?? input.fields.request.method;
  const upstream = await sendInTime(input, { method, headers, body: requestBodyOf(input, method) });
  return answerOf(input, upstream, method);
}

/** The headers of the client that go on, the gateway's own and those of `input.headers` over them. */
function requestHeadersOf(input: IForwardRequestArgs): Record<string, string> {
  const { fields } = input;
  const headers: Record<string, string> = {};
  fields.request.headers.forEach((value, name) => {
    if (!DROPPED_REQUEST_HEADERS.includes(name) && input.withhold?.has(name) !== true) headers[name] = value;
  });
  // The host the address was looked up for: an absolute request target counts, not a `Host` that differs from it.
  if (headers["host"] !== undefined) headers["host"] = fields.url.host;
  headers["traceparent"] = formatTraceparent(fields.trace);
  headers["x-forwarded-for"] = fields.clientAddress;
  headers["x-forwarded-host"] = fields.url.host;
  headers["x-forwarded-proto"] = fields.url.protocol.replace(":", "");
  for (const [name, value] of Object.entries(input.headers)) headers[name] = value;
  return headers;
}

/** The body to send: `input.body`, else the client's, but for `GET`, `HEAD` and a bodyless request. */
function requestBodyOf(input: IForwardRequestArgs, method: string): ReadableStream<Uint8Array> | null {
  if (input.body !== undefined) return new Response(input.body).body;
  return method !== "GET" && method !== "HEAD" && input.isBodyless !== true
    ? input.fields.request.body
    : null;
}

/** Sends the request; `499`, `504` or `502` when the client goes away, no answer comes in time or none comes. */
async function sendInTime(input: IForwardRequestArgs, request: IForwardedRequest): Promise<IncomingMessage> {
  const waitForHeaders = new AbortController();
  const timer = setTimeout(
    () => waitForHeaders.abort(new DOMException("No answer in time.", "TimeoutError")),
    input.durations.forwardTimeout,
  );
  try {
    return await sendRequest({
      transport: input.transport,
      ...(input.agent === undefined ? {} : { agent: input.agent }),
      base: new URL(input.base),
      path: input.path,
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal: AbortSignal.any([waitForHeaders.signal, input.fields.request.signal]),
    });
  } catch (error) {
    throw unansweredError(input, error, waitForHeaders.signal);
  } finally {
    clearTimeout(timer);
  }
}

/** The error of a request the service did not answer: the client went away, the time ran out, or it cannot be reached. */
function unansweredError(
  input: IForwardRequestArgs,
  error: unknown,
  waitForHeaders: AbortSignal,
): FundusError {
  if (input.fields.request.signal.aborted) {
    return new FundusError("client_closed_request", "The client closed the request.", {
      status: 499,
      cause: error,
    });
  }
  const hasTimedOut = waitForHeaders.aborted;
  return new FundusError(
    hasTimedOut ? "gateway_timeout" : "bad_gateway",
    `${input.service} ${hasTimedOut ? "did not answer in time" : "cannot be reached"}.`,
    { status: hasTimedOut ? 504 : 502, cause: error },
  );
}

/** The answer of the service as the answer to the client, its body streamed with the idle limit of its kind. */
function answerOf(input: IForwardRequestArgs, upstream: IncomingMessage, method: string): Response {
  const headers = responseHeadersOf(upstream);
  const status = upstream.statusCode ?? 502;
  if (method === "HEAD" || status === 204 || status === 205 || status === 304) {
    upstream.destroy();
    return new Response(null, { status, headers });
  }
  const stream = webStreamOf(upstream);
  const idleTimeoutMs = isEventStream(headers)
    ? input.durations.eventStreamIdleTimeout
    : input.durations.forwardIdleTimeout;
  return new Response(sendHeadersAtOnce(limitIdleTime(stream, { idleTimeoutMs })), {
    status,
    statusText: upstream.statusMessage ?? "",
    headers,
  });
}

/** The headers of the service's answer that go back, and the gateway's `Via`. */
function responseHeadersOf(upstream: IncomingMessage): Headers {
  const headers = new Headers();
  for (const [name, values] of Object.entries(upstream.headersDistinct)) {
    if (DROPPED_RESPONSE_HEADERS.includes(name)) continue;
    for (const value of values ?? []) headers.append(name, value);
  }
  headers.set("via", "1.1 fundus-gateway");
  return headers;
}
