import type { ServerResponse } from "node:http";
import { createServer } from "node:https";
import type { AddressInfo } from "node:net";
import { TLSSocket } from "node:tls";
import { createCertificateAuthority, issueCertificate, revealPrivateKey } from "@fundusstack/mtls";
import type { CustomerServer } from "./interfaces/CustomerServer.ts";

/** How long the stub's certificates are valid. */
const VALID_FOR_MS = 86_400_000;

/**
 * Starts the server of a customer service: a server certificate of an
 * authority of its own, and a handshake that refuses every client without a
 * certificate of the tenant's authority (`trusted`), as a customer's server
 * does. It answers `200` with what it received and records the clients
 * whose handshake it completed, also those that never send a request. It
 * does not count bare connections: on a developer's machine, tools probe
 * every port that opens on loopback (an IDE that detects servers), and
 * those probes present no certificate of the tenant.
 *
 * @param input - The authority of the tenant's client certificates, and the
 *   address to listen on: a private address of this machine, which the
 *   gateway reaches, or, when absent, every address of it, loopback
 *   included, which the gateway must not reach.
 * @returns The server.
 */
export async function startCustomerServer(input: {
  readonly trusted: string;
  readonly address?: string;
}): Promise<CustomerServer> {
  const authority = await createCertificateAuthority({
    commonName: "Customer server",
    validForMs: VALID_FOR_MS,
  });
  const issued = await issueCertificate({
    authority,
    commonName: input.address ?? "localhost",
    usages: ["server"],
    ...(input.address === undefined
      ? { dnsNames: ["localhost"], ipAddresses: ["127.0.0.1", "::1"] }
      : { ipAddresses: [input.address] }),
    validForMs: VALID_FOR_MS,
  });
  if (!issued.isOk) throw new Error(issued.error.detail);
  const key = revealPrivateKey(issued.value.privateKey);
  if (!key.isOk) throw new Error(key.error.detail);
  const state: {
    clients: string[];
    requests: number;
    last?: ReturnType<CustomerServer["lastRequest"]>;
  } = { clients: [], requests: 0 };
  const server = createServer(
    {
      cert: issued.value.certificate,
      key: key.value,
      ca: input.trusted,
      requestCert: true,
      rejectUnauthorized: true,
    },
    (request, response) => {
      const socket = request.socket;
      const clientName =
        socket instanceof TLSSocket ? String(socket.getPeerCertificate().subject?.CN ?? "") : "";
      const chunks: Buffer[] = [];
      request.on("data", (chunk: Buffer) => chunks.push(chunk));
      request.on("end", () => {
        state.requests += 1;
        state.last = {
          clientName,
          method: request.method ?? "",
          path: request.url ?? "",
          token: (request.headers.authorization ?? "").replace(/^Bearer /u, ""),
          headers: { ...request.headers },
          body: Buffer.concat(chunks).toString("utf8"),
        };
        answer(request.url ?? "", response);
      });
    },
  );
  // Recorded before any request: a client that completes the handshake has reached the server.
  server.on("secureConnection", (socket: TLSSocket) => {
    state.clients.push(String(socket.getPeerCertificate().subject?.CN ?? ""));
  });
  // Without an address Node listens on `::` with IPv4 as well, or on `0.0.0.0` without IPv6.
  await new Promise<void>((resolve) =>
    input.address === undefined ? server.listen(0, resolve) : server.listen(0, input.address, resolve),
  );
  const { port } = server.address() as AddressInfo;
  return {
    url: `https://${input.address ?? "localhost"}:${port}`,
    port,
    authority: authority.certificate,
    lastRequest: () => state.last,
    requests: () => state.requests,
    clients: () => [...state.clients],
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

/** `/status/<code>`: that status with a cookie; `/events`: two server-sent events; anything else `200` with the path. */
function answer(path: string, response: ServerResponse): void {
  const status = /^\/status\/(\d{3})$/u.exec(path)?.[1];
  if (status !== undefined) {
    response.writeHead(Number(status), {
      "content-type": "application/json",
      "set-cookie": "target=1; Path=/",
    });
    response.end(JSON.stringify({ error: "from the target" }));
    return;
  }
  if (path === "/events") {
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.write("data: one\n\n");
    setTimeout(() => response.end("data: two\n\n"), 50);
    return;
  }
  response.setHeader("content-type", "application/json");
  response.end(JSON.stringify({ ok: true, path }));
}
