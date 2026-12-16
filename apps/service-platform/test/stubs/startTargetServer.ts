import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createServer as createTlsServer, type ServerOptions } from "node:https";
import type { AddressInfo } from "node:net";
import { TLSSocket } from "node:tls";
import type { TargetRequest, TargetServer } from "./interfaces/TargetServer.ts";

/**
 * Starts a server of a customer on one address: `/redirect` answers `307` to
 * the loopback of whoever follows it, `/echo-stream` sends every chunk of the
 * body back as it arrives, and every other path answers with what it
 * received, as JSON. With `tls` it serves HTTPS.
 *
 * @param input - The address and the TLS options.
 * @returns The server.
 */
export async function startTargetServer(input: {
  readonly address: string;
  readonly tls?: ServerOptions;
}): Promise<TargetServer> {
  const requests: TargetRequest[] = [];
  const answer = (request: IncomingMessage, response: ServerResponse): void => {
    const { socket } = request;
    const clientName =
      socket instanceof TLSSocket ? String(socket.getPeerCertificate().subject?.CN ?? "") : "";
    const received = { path: request.url ?? "", headers: request.headers, clientName };
    requests.push(received);
    if (received.path === "/redirect") {
      response.writeHead(307, { location: "http://127.0.0.1/elsewhere" }).end();
    } else if (received.path === "/echo-stream") {
      response.writeHead(200, { "content-type": "application/octet-stream" }).flushHeaders();
      request.pipe(response);
    } else answerWithRequest({ request, response, received });
  };
  const server = input.tls === undefined ? createServer(answer) : createTlsServer(input.tls, answer);
  await new Promise<void>((resolve) => server.listen(0, input.address, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `${input.tls === undefined ? "http" : "https"}://${input.address}:${port}`,
    requests: () => requests,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** Answers `200` with the method, path, headers, body and client certificate of the request. */
function answerWithRequest(input: {
  readonly request: IncomingMessage;
  readonly response: ServerResponse;
  readonly received: TargetRequest;
}): void {
  const chunks: Buffer[] = [];
  input.request.on("data", (chunk: Buffer) => chunks.push(chunk));
  input.request.once("end", () => {
    const body = Buffer.concat(chunks).toString("utf8");
    input.response.setHeader("content-type", "application/json");
    input.response.end(JSON.stringify({ method: input.request.method, ...input.received, body }));
  });
}
