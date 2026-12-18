import { FundusError } from "@fundusstack/core";
import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { formatTraceparent, limitIdleTime } from "@fundusstack/server";
import type { ForwardInput } from "./interfaces/ForwardInput.ts";
import { isEventStream } from "./isEventStream.ts";
import { sendHeadersAtOnce } from "./sendHeadersAtOnce.ts";
import { sendRequest } from "./sendRequest.ts";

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
  "x-request-id",
  "x-forwarded-for",
] as const;

/** Response headers the gateway does not pass back: hop-by-hop and what it sets itself. */
const DROPPED_RESPONSE_HEADERS: readonly string[] = [
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "x-request-id",
  "traceresponse",
] as const;

/**
 * Forwards the request to a service: the same method, host, query and body,
 * the trace context and request id of the gateway, and the address of the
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
 */
export async function forwardRequest(input: ForwardInput): Promise<Response> {
  const { fields } = input;
  const headers: Record<string, string> = {};
  fields.request.headers.forEach((value, name) => {
    if (!DROPPED_REQUEST_HEADERS.includes(name) && input.withhold?.has(name) !== true) headers[name] = value;
  });
  headers["traceparent"] = formatTraceparent(fields.trace);
  headers["x-request-id"] = fields.requestId;
  headers["x-forwarded-for"] = fields.clientAddress;
  headers["x-forwarded-host"] = fields.url.host;
  headers["x-forwarded-proto"] = fields.url.protocol.replace(":", "");
  for (const [name, value] of Object.entries(input.headers)) headers[name] = value;
  const method = input.method ?? fields.request.method;
  const body =
    input.body === undefined
      ? method !== "GET" && method !== "HEAD" && input.bodyless !== true
        ? fields.request.body
        : null
      : new Response(input.body).body;
  const clientGone = fields.request.signal;
  const waitForHeaders = new AbortController();
  const timer = setTimeout(
    () => waitForHeaders.abort(new DOMException("No answer in time.", "TimeoutError")),
    input.durations.forwardTimeout,
  );
  let upstream: IncomingMessage;
  try {
    upstream = await sendRequest({
      transport: input.transport,
      ...(input.agent === undefined ? {} : { agent: input.agent }),
      base: new URL(input.base),
      path: input.path,
      method,
      headers,
      body,
      signal: AbortSignal.any([waitForHeaders.signal, clientGone]),
    });
  } catch (error) {
    if (clientGone.aborted) {
      throw new FundusError("client_closed_request", "The client closed the request.", {
        status: 499,
        cause: error,
      });
    }
    const timedOut = waitForHeaders.signal.aborted;
    throw new FundusError(
      timedOut ? "gateway_timeout" : "bad_gateway",
      `${input.service} ${timedOut ? "did not answer in time" : "cannot be reached"}.`,
      { status: timedOut ? 504 : 502, cause: error },
    );
  } finally {
    clearTimeout(timer);
  }
  const answer = new Headers();
  for (const [name, values] of Object.entries(upstream.headersDistinct)) {
    if (DROPPED_RESPONSE_HEADERS.includes(name)) continue;
    for (const value of values ?? []) answer.append(name, value);
  }
  answer.set("via", "1.1 fundus-gateway");
  const status = upstream.statusCode ?? 502;
  const hasNoBody = method === "HEAD" || status === 204 || status === 205 || status === 304;
  if (hasNoBody) {
    upstream.destroy();
    return new Response(null, { status, headers: answer });
  }
  const stream = Readable.toWeb(upstream) as ReadableStream<Uint8Array>;
  const idleTimeoutMs = isEventStream(answer)
    ? input.durations.eventStreamIdleTimeout
    : input.durations.forwardIdleTimeout;
  return new Response(sendHeadersAtOnce(limitIdleTime(stream, { idleTimeoutMs })), {
    status,
    statusText: upstream.statusMessage ?? "",
    headers: answer,
  });
}
