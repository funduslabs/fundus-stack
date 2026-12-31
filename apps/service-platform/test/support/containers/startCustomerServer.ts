import { createCertificateAuthority, issueCertificate, revealPrivateKey } from "@fundusstack/server-sdk/mtls";
import type { StartedNetwork, StartedTestContainer } from "testcontainers";
import type { CustomerServer } from "../interfaces/CustomerServer.ts";
import { hostOf } from "../service/hostOf.ts";
import { startTestServer } from "./startTestServer.ts";

/** How long the server's certificates are valid. */
const VALID_FOR_MS = 86_400_000;

/** A request the server recorded. */
type Received = NonNullable<ReturnType<CustomerServer["lastRequest"]>>;

/**
 * Starts the server of a customer service in a container
 * (`test/containers/testServer.mjs`, role `customer`; policy 06 § 6.3 (6)):
 * a server certificate of an authority of its own, and a handshake that
 * refuses every client without a certificate of the tenant's authority
 * (`trusted`), as a customer's server does. It records the clients whose
 * handshake it completed, also those that never send a request, so probes
 * of ports without a certificate of the tenant do not count. It answers
 * `404` for its manifest until the scenario gives it one (`serveManifest`).
 *
 * @param input - The authority of the tenant's client certificates, its
 *   name on the run's network, and, for a server the proxy must not
 *   reach, the proxy container, on whose loopback it then listens.
 */
export async function startCustomerServer(input: {
  readonly trusted: string;
  readonly name: string;
  readonly network: StartedNetwork;
  readonly inNetworkOf?: StartedTestContainer;
}): Promise<CustomerServer> {
  const authority = await createCertificateAuthority({
    commonName: "Customer server",
    validForMs: VALID_FOR_MS,
  });
  const host = input.inNetworkOf === undefined ? hostOf(input.name) : "localhost";
  const issued = await issueCertificate({
    authority,
    commonName: host,
    usages: ["server"],
    dnsNames: [host],
    ...(input.inNetworkOf === undefined ? {} : { ipAddresses: ["127.0.0.1", "::1"] }),
    validForMs: VALID_FOR_MS,
  });
  if (!issued.isOk) throw new Error(issued.error.detail);
  const key = revealPrivateKey(issued.value.privateKey);
  if (!key.isOk) throw new Error(key.error.detail);
  const server = await startTestServer({
    role: "customer",
    name: input.name,
    network: input.network,
    ...(input.inNetworkOf === undefined ? {} : { inNetworkOf: input.inNetworkOf }),
    tls: { certificate: issued.value.certificate, key: key.value, authority: input.trusted },
  });
  const received = async (kind: "request" | "manifest"): Promise<Received[]> =>
    (await server.records()).flatMap((record) =>
      record[kind] === undefined ? [] : [record[kind] as Received],
    );
  return {
    server,
    url: `https://${server.host}:${server.port}`,
    port: server.port,
    authority: authority.certificate,
    lastRequest: async () => (await received("request")).at(-1),
    requests: async () => (await received("request")).length,
    lastManifestRequest: async () => (await received("manifest")).at(-1),
    serveManifest: server.serveManifest,
    clients: async () =>
      (await server.records()).flatMap((record) =>
        typeof record["client"] === "string" ? [record["client"]] : [],
      ),
    close: async () => {
      await server.container.stop();
    },
  };
}
