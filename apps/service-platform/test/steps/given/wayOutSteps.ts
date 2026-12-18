/**
 * @file Steps for what a scenario of the way out needs: the JWT of a service,
 * a server of a customer at a private address and a gateway that blocks
 * private networks.
 */
import { Given } from "@cucumber/cucumber";
import { createCertificateAuthority, issueCertificate, revealPrivateKey } from "@fundusstack/mtls";
import { findFreePort, useDatabase, waitUntil } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { productSecretOf } from "../../support/registry/productSecretOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { internalTlsOf } from "../../support/service/internalTlsOf.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { testWayOut } from "../../support/wayOut/testWayOut.ts";
import { startTargetServer } from "../../support/containers/startTargetServer.ts";
import { hostOf } from "../../support/service/hostOf.ts";

Given(
  "the service {string} holds a JWT for {string} of {string}",
  async function (this: PlatformWorld, service: string, audience: string, tenant: string) {
    const secret = Buffer.from(`${service}:${productSecretOf(service)}`).toString("base64");
    this.pendingRequest = {
      headers: {
        authorization: `Basic ${secret}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: `grant_type=client_credentials&resource=urn:fundus:tenant:${requireTenant(this, tenant).id}&audience=${audience}`,
    };
    const { response } = await sendScenarioRequest(this, {
      method: "POST",
      // On the tenant's host, which every gateway of a scenario serves.
      tenant,
      path: "/api/platform/v1/auth/oauth/token",
    });
    const token = (response.json as { readonly access_token?: string } | undefined)?.access_token;
    ok(token, `No token: ${response.status} ${response.text}`);
    this.values.set("wayOutToken", token);
  },
);

/** Remembers the server as `{target}` (its URL) and `{targetHost}` (host and port). */
function remember(world: PlatformWorld, server: Awaited<ReturnType<typeof startTargetServer>>): void {
  world.targetServer = server;
  world.values.set("target", server.url);
  world.values.set("targetHost", new URL(server.url).host);
  world.values.set("targetPort", new URL(server.url).port);
}

Given("a server of a customer at a private address", async function (this: PlatformWorld) {
  remember(
    this,
    await startTargetServer({ name: `target-${this.scenarioId}`, network: this.environment.network }),
  );
});

Given(
  "a server of a customer at a private address over HTTPS that asks for a client certificate of {string}",
  async function (this: PlatformWorld, tenant: string) {
    const tenantId = requireTenant(this, tenant).id;
    const trusted = await waitUntil(
      () =>
        useDatabase(superuserUrl(this), async (sql) => {
          const rows = await sql<{ certificate: string }[]>`
            select certificate from platform.trust_tenant_authority where tenant_id = ${tenantId}`;
          return rows[0]?.certificate;
        }),
      { timeoutMs: 15_000, description: `the authority of tenant ${tenantId}` },
    );
    const name = `target-${this.scenarioId}`;
    const validForMs = 86_400_000;
    const authority = await createCertificateAuthority({ commonName: "Public", validForMs });
    const issued = await issueCertificate({
      authority,
      commonName: "customer",
      usages: ["server"],
      dnsNames: [hostOf(name)],
      validForMs,
    });
    ok(issued.isOk, "No certificate for the customer's server.");
    const key = revealPrivateKey(issued.value.privateKey);
    ok(key.isOk, "No key for the customer's server.");
    this.publicAuthorityFile = join(this.environment.runDirectory, `public-${this.scenarioId}.crt`);
    writeFileSync(this.publicAuthorityFile, authority.certificate);
    const tls = { certificate: issued.value.certificate, key: key.value, authority: trusted };
    remember(this, await startTargetServer({ name, network: this.environment.network, tls }));
  },
);

Given("a gateway whose way out blocks private networks", async function (this: PlatformWorld) {
  const { environment } = this;
  const wayOutPort = await findFreePort();
  const gateway = await startGateway({
    appPlatformUrl: environment.hostServer.url,
    name: `private-${this.scenarioId}-gateway`,
    port: await findFreePort(),
    platformUrl: `https://${environment.platform.host}:${environment.platform.port}`,
    tls: internalTlsOf(environment.runDirectory).gateway,
    // All addresses: its certificate is for `localhost`, whichever address that is.
    wayOut: testWayOut({ port: wayOutPort, shouldBlockPrivateNetworks: true }),
    valkeyUrl: environment.valkey.networkUrl ?? environment.valkey.url,
    trustedNetworks: environment.trustedNetworks,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpEndpoint },
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  this.replicas.push(gateway);
  await waitForReadiness(gateway.port);
  this.wayOut = { url: `https://localhost:${wayOutPort}` };
});
