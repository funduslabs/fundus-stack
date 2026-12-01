import { formatTraceparent, limitIdleTime } from "@funduslabs/server";
import { FundusError } from "@funduslabs/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ForwardInput } from "../interfaces/ForwardInput.ts";

/** Request headers the proxy does not pass on: hop-by-hop, credentials and those it sets itself. */
const DROPPED_REQUEST_HEADERS = new Set([
  "host",
  "cookie",
  "authorization",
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
  "x-request-id",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
]);

/** Response headers the proxy does not pass back: hop-by-hop and what `fetch` already decoded. */
const DROPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
]);

/**
 * Forwards a request to the product (ADR G-0011 §6.6.6, §6.6.9): the same
 * method, path below the product, query and body, with the product JWT as
 * bearer token, the trace context and request id, and the client's
 * address; cookies and the caller's credential stay behind. Request and
 * answer are streamed, not buffered (ADR G-0012 §7.2: Streamable HTTP and
 * SSE). A product that cannot be reached is `502` `bad_gateway`, one
 * that sends no status and headers within `durations.proxyTimeout` `504`
 * `gateway_timeout`. A streamed answer has no total limit; it is closed
 * when the product stays silent for `durations.proxyIdleTimeout`. A
 * client that goes away cancels the request to the product.
 */
export async function forwardToProduct(context: RequestContext, input: ForwardInput): Promise<Response> {
  const target = `${input.product.config.origin.replace(/\/+$/u, "")}${input.path}${context.url.search}`;
  const headers = new Headers();
  context.request.headers.forEach((value, name) => {
    if (!DROPPED_REQUEST_HEADERS.has(name)) headers.set(name, value);
  });
  headers.set("authorization", `Bearer ${input.token}`);
  headers.set("traceparent", formatTraceparent(context.trace));
  headers.set("x-request-id", context.requestId);
  headers.set("x-forwarded-for", context.clientAddress);
  headers.set("x-forwarded-host", context.url.host);
  headers.set("x-forwarded-proto", context.url.protocol.replace(":", ""));
  const hasBody = input.method !== "GET" && input.method !== "HEAD";
  const { proxyTimeout, proxyIdleTimeout } = context.config.durations;
  const clientGone = context.request.signal;
  const waitForHeaders = new AbortController();
  const timer = setTimeout(
    () => waitForHeaders.abort(new DOMException("No answer in time.", "TimeoutError")),
    proxyTimeout,
  );
  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: input.method,
      headers,
      redirect: "manual",
      signal: AbortSignal.any([waitForHeaders.signal, clientGone]),
      ...(hasBody ? { body: context.request.body, duplex: "half" } : {}),
    } as RequestInit);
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
      `${input.product.slug} ${timedOut ? "did not answer in time" : "cannot be reached"}.`,
      { status: timedOut ? 504 : 502 },
    );
  } finally {
    clearTimeout(timer);
  }
  const answer = new Headers();
  upstream.headers.forEach((value, name) => {
    if (!DROPPED_RESPONSE_HEADERS.has(name)) answer.append(name, value);
  });
  const body =
    upstream.body === null
      ? null
      : sendHeadersAtOnce(limitIdleTime(upstream.body, { idleTimeoutMs: proxyIdleTimeout }));
  return new Response(body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: answer,
  });
}

/**
 * Puts an empty chunk before the body: the server writes status and
 * headers with the first chunk, so without it a client would not see the
 * product's answer begin until the product sent data, and a stream idle
 * from the start would end without any status. Reads only when asked;
 * cancelling it cancels the body.
 */
function sendHeadersAtOnce(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  let started = false;
  let flushed = false;
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (!started) {
          started = true;
          controller.enqueue(new Uint8Array(0));
          return;
        }
        if (!flushed) {
          // The server sends the headers it queued on the next tick; a body
          // that fails at once must not reset the connection before that.
          flushed = true;
          await new Promise((resolve) => setImmediate(resolve));
        }
        const chunk = await reader.read();
        if (chunk.done) controller.close();
        else controller.enqueue(chunk.value);
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    },
    { highWaterMark: 0 },
  );
}
