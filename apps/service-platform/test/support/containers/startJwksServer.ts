import type { JWK } from "jose";
import type { StartedNetwork } from "testcontainers";
import type { JwksServer } from "../interfaces/JwksServer.ts";
import { startTestServer } from "./startTestServer.ts";

/**
 * Starts a server in a container on the run's network
 * (`test/containers/testServer.mjs`, role `jwks`) that answers every
 * request with the JWKS of the keys; the way out reaches it with
 * `oauth.jwksUri.canReachPrivateNetworks`.
 */
export async function startJwksServer(input: {
  readonly keys: readonly JWK[];
  readonly name: string;
  readonly network: StartedNetwork;
}): Promise<JwksServer> {
  const server = await startTestServer({
    role: "jwks",
    name: input.name,
    network: input.network,
    environment: { JWKS: JSON.stringify({ keys: input.keys }) },
  });
  return { url: `http://${server.host}:${server.port}/jwks`, container: server.container };
}
