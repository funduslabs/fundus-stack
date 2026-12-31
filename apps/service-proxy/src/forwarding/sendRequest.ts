import http, { type ClientRequest, type IncomingMessage } from "node:http";
import https, { type Agent, type RequestOptions } from "node:https";
import { isIP } from "node:net";
import { OUTSIDE_CONNECT_OPTIONS } from "./OUTSIDE_CONNECT_OPTIONS.ts";
import type { ISendRequestArgs } from "./interfaces/ISendRequestArgs.ts";
import { keepReadingAfterFailedWrite } from "../services/keepReadingAfterFailedWrite.ts";
import { nodeStreamOf } from "../services/nodeStreamOf.ts";
import { usePlainAgents } from "../clients/usePlainAgents.ts";

/**
 * Up to this many bytes of a body a service has taken out of the connection
 * when it answers, whether it wants them or not: a server reads that much at
 * once.
 */
const READ_AT_ONCE_BYTES = 65_536;

/**
 * Sends the request and resolves with the answer as soon as its status and
 * headers are there. Over mutual TLS a plain `http:` base is refused before
 * anything is sent.
 *
 * A service may answer without reading the whole body. The rest is still in
 * the connection then, and the next request on it would wait behind it until
 * the service closes the connection. So a connection whose body may not have
 * been read is closed after the answer instead of being kept
 * (`isBodyRead`), whatever the service does. The rest of the client's body is
 * discarded, for the same reason: the client's connection is kept too. A
 * service may also close the connection itself while the body is sent; its
 * answer counts all the same (`keepReadingAfterFailedWrite`).
 *
 * @param input - The transport, the agent of a tenant's server, the base
 *   address and path, method, headers, body and the signal that aborts it.
 * @returns The answer, as soon as its status and headers are there.
 */
export function sendRequest(input: ISendRequestArgs): Promise<IncomingMessage> {
  const isHttps = input.base.protocol === "https:";
  if (input.transport.isMutual && !isHttps) {
    return Promise.reject(new Error("Plain HTTP is refused: proxy.tls asks for mutual TLS."));
  }
  // The agent of a tenant's server guards its addresses; without it nothing would.
  if (input.agent !== undefined && !isHttps) {
    return Promise.reject(new Error("Plain HTTP is refused: a server of a tenant is reached over TLS."));
  }
  const agent = isHttps
    ? (input.agent ?? input.transport.agent() ?? usePlainAgents().https)
    : usePlainAgents().http;
  const options = requestOptionsOf(input, agent);
  return new Promise((resolve, reject) => {
    // Node frames the body of GET, DELETE and the like only when told to.
    const request = (isHttps ? https : http).request(options);
    keepReadingAfterFailedWrite(request);
    const sent = sendBody(request, input.body);
    request.once("response", (answer) => {
      if (!isBodyRead({ request, answer, sentBytes: sent.bytes })) request.shouldKeepAlive = false;
      resolve(answer);
    });
    // Also after the answer, when the connection closes under the rest of the body.
    request.on("error", reject);
  });
}

/** The options of the request of `node:http` or `node:https`. */
function requestOptionsOf(input: ISendRequestArgs, agent: Agent | http.Agent): RequestOptions {
  const isHttps = input.base.protocol === "https:";
  // `node:http` takes an IPv6 address without the brackets of a URL.
  const hostname = input.base.hostname.replace(/^\[(.*)\]$/u, "$1");
  return {
    // The certificate is checked against the service's name, not the
    // client's Host, which the request keeps for service-platform. An IP
    // address is no server name (RFC 6066) and is checked as it is.
    ...(isHttps && isIP(hostname) === 0 ? { servername: hostname } : {}),
    agent,
    // A server of a tenant is outside the installation, where packets get lost.
    ...(input.agent === undefined ? {} : OUTSIDE_CONNECT_OPTIONS),
    protocol: input.base.protocol,
    hostname,
    ...(input.base.port === "" ? {} : { port: input.base.port }),
    path: `${input.base.pathname.replace(/\/+$/u, "")}${input.path}`,
    method: input.method,
    headers: input.body === null ? input.headers : { ...input.headers, "transfer-encoding": "chunked" },
    signal: input.signal,
  };
}

/**
 * Whether the service has surely read the body when its answer begins:
 * there was none, or all of it was sent before, it is so small that a
 * server reads it at once, and the service did not refuse the request. A
 * body that was sent only lies in the buffers of the operating systems;
 * nothing tells whether the service took it from there.
 */
function isBodyRead(input: {
  readonly request: ClientRequest;
  readonly answer: IncomingMessage;
  readonly sentBytes: number;
}): boolean {
  const { request, answer, sentBytes } = input;
  if (!request.writableFinished) return false;
  return sentBytes === 0 || (sentBytes <= READ_AT_ONCE_BYTES && (answer.statusCode ?? 500) < 400);
}

/**
 * Ends the request at once without a body, else streams the body into it;
 * once the request is over, what is left of the body is read and discarded.
 *
 * @returns How many bytes of the body were sent so far.
 */
function sendBody(
  request: ClientRequest,
  body: ReadableStream<Uint8Array> | null,
): { readonly bytes: number } {
  const sent = { bytes: 0 };
  if (body === null) {
    request.end();
    return sent;
  }
  const source = nodeStreamOf(body);
  source.once("error", (error) => request.destroy(error));
  source.on("data", (chunk: Uint8Array) => {
    sent.bytes += chunk.byteLength;
  });
  source.pipe(request);
  request.once("close", () => {
    source.unpipe(request);
    source.resume();
  });
  return sent;
}
