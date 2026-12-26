import { formatExchange } from "@fundusstack/testing-sdk/steps";
import { createTestClient } from "../createTestClient.ts";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ProductCredentialInput } from "../interfaces/ProductCredentialInput.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { productSecretOf } from "./productSecretOf.ts";

/**
 * Gets a product credential the way a product does: the client
 * credentials grant on the operator address with HTTP Basic and the tenant named
 * in `resource`; in a self-hosted installation of the scenario, which has no
 * operator address, on the tenant's. The product becomes a principal under its slug that
 * sends the credential as bearer token; it is remembered as
 * `{<product>.credential}`.
 */
export async function createProductCredentialThroughApi(
  world: PlatformWorld,
  input: ProductCredentialInput,
): Promise<void> {
  const client = createTestClient();
  const tenant = requireTenant(world, input.tenant);
  const basic = Buffer.from(`${input.product}:${productSecretOf(input.product)}`).toString("base64");
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client,
    request: {
      method: "POST",
      host: world.values.has("installationStarts") ? tenant.host : testBaseHost,
      path: "/api/platform/v1/auth/oauth/token",
      headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${basic}` },
      body: `grant_type=client_credentials&resource=urn:fundus:tenant:${tenant.id}`,
    },
  });
  const token = (exchange.response.json as { readonly access_token?: unknown } | undefined)?.access_token;
  if (exchange.response.status !== 200 || typeof token !== "string") {
    throw new Error(`Expected a product credential:\n${formatExchange(exchange)}`);
  }
  world.values.set(`${input.product}.credential`, token);
  world.principals.set(input.product, {
    alias: input.product,
    email: "",
    headers: { authorization: `Bearer ${token}` },
    client,
  });
}
