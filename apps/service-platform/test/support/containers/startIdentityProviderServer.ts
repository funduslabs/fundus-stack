import type { StartedNetwork } from "testcontainers";
import type { IdentityProviderServer, TokenRequest } from "../interfaces/IdentityProviderServer.ts";
import { hostOf } from "../service/hostOf.ts";
import { startTestServer } from "./startTestServer.ts";

/**
 * Starts the OpenID Connect identity providers of a scenario in a
 * container on the run's network (`test/containers/testServer.mjs`, role
 * `oidc`, policy 06 § 6.3 (10)): the way out reaches them as a tenant's
 * providers on a private address.
 */
export async function startIdentityProviderServer(input: {
  readonly name: string;
  readonly network: StartedNetwork;
}): Promise<IdentityProviderServer> {
  const url = `http://${hostOf(input.name)}:8443`;
  const server = await startTestServer({
    role: "oidc",
    name: input.name,
    network: input.network,
    environment: { ISSUER_BASE: url },
  });
  return {
    url,
    tokenRequests: async () =>
      (await server.records()).flatMap((record) => {
        const request = record["request"] as TokenRequest | undefined;
        return request === undefined ? [] : [request];
      }),
    container: server.container,
  };
}
