import { limitIdleTime, WAY_OUT_HEADERS } from "@fundusstack/server";
import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { sendHeadersAtOnce } from "../../../forwarding/sendHeadersAtOnce.ts";

/**
 * Answer headers the way out does not pass back: those of one connection,
 * what the gateway sets itself and its own error mark, which a target must
 * not be able to set.
 */
function heldBack(): readonly string[] {
  return [
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "transfer-encoding",
    "upgrade",
    "x-request-id",
    "traceresponse",
    WAY_OUT_HEADERS.error,
  ];
}

/**
 * The answer of the target as the answer to the service: status, headers and
 * the streamed body, which is closed when the target stays silent too long.
 *
 * @param input - The answer, the method of the call and the idle limit.
 * @returns The response.
 */
export function answerOfTarget(input: {
  readonly upstream: IncomingMessage;
  readonly method: string;
  readonly idleTimeoutMs: number;
}): Response {
  const { upstream, method } = input;
  const headers = new Headers();
  for (const [name, values] of Object.entries(upstream.headersDistinct)) {
    if (heldBack().includes(name)) continue;
    for (const value of values ?? []) headers.append(name, value);
  }
  const status = upstream.statusCode ?? 502;
  if (method === "HEAD" || status === 204 || status === 205 || status === 304) {
    upstream.destroy();
    return new Response(null, { status, headers });
  }
  const body = Readable.toWeb(upstream) as ReadableStream<Uint8Array>;
  return new Response(sendHeadersAtOnce(limitIdleTime(body, { idleTimeoutMs: input.idleTimeoutMs })), {
    status,
    statusText: upstream.statusMessage ?? "",
    headers,
  });
}
