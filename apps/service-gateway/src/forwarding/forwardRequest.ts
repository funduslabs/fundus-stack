import { FundusError } from "@fundusstack/core";
import http, { type IncomingMessage } from "node:http";
import https, { type Agent } from "node:https";
import { isIP } from "node:net";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { formatTraceparent, limitIdleTime } from "@fundusstack/server";
import type { ForwardInput } from "./interfaces/ForwardInput.ts";
import { isEventStream } from "./isEventStream.ts";
import { sendHeadersAtOnce } from "./sendHeadersAtOnce.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";

/** Request headers the gateway does not pass on: hop-by-hop and those it sets itself. */
const DROPPED_REQUEST_HEADERS: ReadonlySet<string> = new Set([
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
]);

/** Response headers the gateway does not pass back: hop-by-hop and what it sets itself. */
const DROPPED_RESPONSE_HEADERS: ReadonlySet<string> = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "x-request-id",
  "traceresponse",
]);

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
    if (!DROPPED_REQUEST_HEADERS.has(name) && input.withhold?.has(name) !== true) headers[name] = value;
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
    upstream = await send({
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
    if (DROPPED_RESPONSE_HEADERS.has(name)) continue;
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

/**
 * Sends the request and resolves with the answer as soon as its status and
 * headers are there. Over mutual TLS a plain `http:` base is refused before
 * anything is sent.
 */
function send(input: {
  readonly transport: InternalTransport;
  readonly agent?: Agent;
  readonly base: URL;
  readonly path: string;
  readonly method: string;
  readonly headers: Record<string, string>;
  readonly body: ReadableStream<Uint8Array> | null;
  readonly signal: AbortSignal;
}): Promise<IncomingMessage> {
  const isHttps = input.base.protocol === "https:";
  if (input.transport.isMutual && !isHttps) {
    return Promise.reject(new Error("Plain HTTP is refused: gateway.tls asks for mutual TLS."));
  }
  // The agent of a tenant's server guards its addresses; without it nothing would.
  if (input.agent !== undefined && !isHttps) {
    return Promise.reject(new Error("Plain HTTP is refused: a server of a tenant is reached over TLS."));
  }
  const agent = isHttps ? (input.agent ?? input.transport.agent()) : undefined;
  // `node:http` takes an IPv6 address without the brackets of a URL.
  const hostname = input.base.hostname.replace(/^\[(.*)\]$/u, "$1");
  return new Promise((resolve, reject) => {
    // Node frames the body of GET, DELETE and the like only when told to.
    const request = (isHttps ? https : http).request({
      // The certificate is checked against the service's name, not the
      // client's Host, which the request keeps for service-platform. An IP
      // address is no server name (RFC 6066) and is checked as it is.
      ...(isHttps && isIP(hostname) === 0 ? { servername: hostname } : {}),
      ...(agent === undefined ? {} : { agent }),
      protocol: input.base.protocol,
      hostname,
      ...(input.base.port === "" ? {} : { port: input.base.port }),
      path: `${input.base.pathname.replace(/\/+$/u, "")}${input.path}`,
      method: input.method,
      headers: input.body === null ? input.headers : { ...input.headers, "transfer-encoding": "chunked" },
      signal: input.signal,
    });
    request.once("response", resolve);
    request.once("error", reject);
    if (input.body === null) request.end();
    else {
      const source = Readable.fromWeb(input.body as NodeReadableStream);
      source.once("error", (error) => request.destroy(error));
      source.pipe(request);
    }
  });
}
