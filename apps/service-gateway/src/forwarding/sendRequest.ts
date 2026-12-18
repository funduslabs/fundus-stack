import http, { type IncomingMessage } from "node:http";
import https, { type Agent } from "node:https";
import { isIP } from "node:net";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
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
export function sendRequest(input: {
  readonly transport: IInternalTransport;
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
  const agent = isHttps
    ? (input.agent ?? input.transport.agent() ?? usePlainAgents().https)
    : usePlainAgents().http;
  // `node:http` takes an IPv6 address without the brackets of a URL.
  const hostname = input.base.hostname.replace(/^\[(.*)\]$/u, "$1");
  return new Promise((resolve, reject) => {
    // Node frames the body of GET, DELETE and the like only when told to.
    const request = (isHttps ? https : http).request({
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
