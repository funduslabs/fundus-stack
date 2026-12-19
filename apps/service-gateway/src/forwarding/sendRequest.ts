import http, { type ClientRequest, type IncomingMessage } from "node:http";
import https, { type Agent, type RequestOptions } from "node:https";
import { isIP } from "node:net";
import type { ISendRequestArgs } from "./interfaces/ISendRequestArgs.ts";
import { nodeStreamOf } from "../services/nodeStreamOf.ts";
import { usePlainAgents } from "../clients/usePlainAgents.ts";

/**
 * Sends the request and resolves with the answer as soon as its status and
 * headers are there. Over mutual TLS a plain `http:` base is refused before
 * anything is sent.
 *
 * @param input - The transport, the agent of a tenant's server, the base
 *   address and path, method, headers, body and the signal that aborts it.
 * @returns The answer, as soon as its status and headers are there.
 */
export function sendRequest(input: ISendRequestArgs): Promise<IncomingMessage> {
  const isHttps = input.base.protocol === "https:";
  if (input.transport.isMutual && !isHttps) {
    return Promise.reject(new Error("Plain HTTP is refused: gateway.tls asks for mutual TLS."));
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
    request.once("response", resolve);
    request.once("error", reject);
    sendBody(request, input.body);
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
    protocol: input.base.protocol,
    hostname,
    ...(input.base.port === "" ? {} : { port: input.base.port }),
    path: `${input.base.pathname.replace(/\/+$/u, "")}${input.path}`,
    method: input.method,
    headers: input.body === null ? input.headers : { ...input.headers, "transfer-encoding": "chunked" },
    signal: input.signal,
  };
}

/** Ends the request at once without a body, else streams the body into it. */
function sendBody(request: ClientRequest, body: ReadableStream<Uint8Array> | null): void {
  if (body === null) {
    request.end();
    return;
  }
  const source = nodeStreamOf(body);
  source.once("error", (error) => request.destroy(error));
  source.pipe(request);
}
