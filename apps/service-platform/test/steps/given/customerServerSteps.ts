/**
 * @file Steps for the server of a customer service that trusts only the
 * client certificates of one tenant's authority, and what it received.
 */
import { After, Given, Then } from "@cucumber/cucumber";
import { useDatabase, waitUntil } from "@fundusstack/testing";
import { decodeJwt } from "jose";
import { equal, ok } from "node:assert/strict";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { privateAddressOfHost } from "../../support/wayOut/privateAddressOfHost.ts";
import { startCustomerServer } from "../../stubs/startCustomerServer.ts";

/** The certificate of a tenant's authority, once the platform created it. */
async function tenantAuthorityOf(world: PlatformWorld, tenantId: string): Promise<string> {
  return waitUntil(
    () =>
      useDatabase(superuserUrl(world), async (sql) => {
        const rows = await sql<{ certificate: string }[]>`
          select certificate from platform.trust_tenant_authority where tenant_id = ${tenantId}`;
        return rows[0]?.certificate;
      }),
    { timeoutMs: 15_000, description: `the authority of tenant ${tenantId}` },
  );
}

Given(
  "a customer server that trusts only the client certificates of {string}",
  async function (this: PlatformWorld, tenant: string) {
    const trusted = await tenantAuthorityOf(this, requireTenant(this, tenant).id);
    // At a private address, as in a customer's network: the gateway never reaches loopback.
    const server = await startCustomerServer({ trusted, address: privateAddressOfHost() });
    this.customerServer = server;
    this.values.set("customerServerUrl", server.url);
    this.values.set("customerServerAuthority", JSON.stringify(server.authority).slice(1, -1));
  },
);

Then(
  "the customer server received {string} with the client certificate of {string} and a JWT for {string}",
  function (this: PlatformWorld, path: string, tenant: string, audience: string) {
    const last = this.customerServer?.lastRequest();
    ok(last, "The customer server received no request.");
    equal(last.path, path);
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    equal(decodeJwt(last.token).aud, audience);
  },
);

After(async function (this: PlatformWorld) {
  await this.customerServer?.close();
});
