import { createServer } from "node:https";
import type { AddressInfo } from "node:net";
import { TLSSocket } from "node:tls";
import { createCertificateAuthority, issueCertificate, revealPrivateKey } from "@fundusstack/mtls";
import type { CustomerServer } from "./interfaces/CustomerServer.ts";

/** How long the stub's certificates are valid. */
const VALID_FOR_MS = 86_400_000;

/**
 * Starts the server of a customer service on `localhost`: a server
 * certificate of an authority of its own, and a handshake that refuses
 * every client without a certificate of the tenant's authority (`trusted`),
 * as a customer's server does. It answers `200` with what it received.
 */
export async function startCustomerServer(trusted: string): Promise<CustomerServer> {
  const authority = await createCertificateAuthority({
    commonName: "Customer server",
    validForMs: VALID_FOR_MS,
  });
  const issued = await issueCertificate({
    authority,
    commonName: "localhost",
    usages: ["server"],
    dnsNames: ["localhost"],
    validForMs: VALID_FOR_MS,
  });
  if (!issued.isOk) throw new Error(issued.error.detail);
  const key = revealPrivateKey(issued.value.privateKey);
  if (!key.isOk) throw new Error(key.error.detail);
  const state: { last?: { readonly clientName: string; readonly path: string; readonly token: string } } = {};
  const server = createServer(
    {
      cert: issued.value.certificate,
      key: key.value,
      ca: trusted,
      requestCert: true,
      rejectUnauthorized: true,
    },
    (request, response) => {
      const socket = request.socket;
      const clientName =
        socket instanceof TLSSocket ? String(socket.getPeerCertificate().subject?.CN ?? "") : "";
      state.last = {
        clientName,
        path: request.url ?? "",
        token: (request.headers.authorization ?? "").replace(/^Bearer /u, ""),
      };
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify({ ok: true, path: request.url }));
    },
  );
  await new Promise<void>((resolve) => server.listen(0, "localhost", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `https://localhost:${port}`,
    authority: authority.certificate,
    lastRequest: () => state.last,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}
