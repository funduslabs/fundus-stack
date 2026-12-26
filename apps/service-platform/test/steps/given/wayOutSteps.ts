/**
 * @file Steps for what a scenario of the way out needs: the JWT of a service,
 * a server of a customer at a private address and a gateway that blocks
 * private networks.
 */
import { Given } from "@cucumber/cucumber";
import { createCertificateAuthority, issueCertificate, revealPrivateKey } from "@fundusstack/server-sdk/mtls";
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { ok } from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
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
import { authorityThroughApi } from "../../support/trust/authorityThroughApi.ts";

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

/** A server certificate for the name, of a new authority, as PEM. */
async function issueServerCertificate(input: {
  readonly authorityName: string;
  readonly dnsName: string;
}): Promise<{ readonly authority: string; readonly certificate: string; readonly key: string }> {
  const validForMs = 86_400_000;
  const authority = await createCertificateAuthority({ commonName: input.authorityName, validForMs });
  const issued = await issueCertificate({
    authority,
    commonName: "customer",
    usages: ["server"],
    dnsNames: [input.dnsName],
    validForMs,
  });
  ok(issued.isOk, "No certificate for the customer's server.");
  const key = revealPrivateKey(issued.value.privateKey);
  ok(key.isOk, "No key for the customer's server.");
  return { authority: authority.certificate, certificate: issued.value.certificate, key: key.value };
}

/** Remembers the server as `{target}` (its URL) `{targetHost}` (host and port), `{targetName}` and `{targetPort}`. */
function remember(world: PlatformWorld, server: Awaited<ReturnType<typeof startTargetServer>>): void {
  world.targetServer = server;
  world.values.set("target", server.url);
  world.values.set("targetHost", new URL(server.url).host);
  world.values.set("targetPort", new URL(server.url).port);
  world.values.set("targetName", new URL(server.url).hostname);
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
    const trusted = await authorityThroughApi(this, tenant);
    const name = `target-${this.scenarioId}`;
    const issued = await issueServerCertificate({ authorityName: "Public", dnsName: hostOf(name) });
    this.publicAuthorityFile = join(this.environment.runDirectory, `public-${this.scenarioId}.crt`);
    writeFileSync(this.publicAuthorityFile, issued.authority);
    const tls = { certificate: issued.certificate, key: issued.key, authority: trusted };
    remember(this, await startTargetServer({ name, network: this.environment.network, tls }));
  },
);

Given(
  /^a server of a customer at a private address over HTTPS with a certificate of a private authority( that names another host)?, for "([^"]*)" and "([^"]*)"$/u,
  async function (this: PlatformWorld, otherHost: string | null, first: string, second: string) {
    // It takes the client certificates of both, so only its own certificate can be why a call fails.
    const trusted = [await authorityThroughApi(this, first), await authorityThroughApi(this, second)];
    await this.targetServer?.close();
    const name = `${otherHost === null ? "private" : "misnamed"}-${this.scenarioId}`;
    const issued = await issueServerCertificate({
      authorityName: "Private",
      dnsName: otherHost === null ? hostOf(name) : "another-host.test",
    });
    const tls = { certificate: issued.certificate, key: issued.key, authority: trusted.join("\n") };
    remember(this, await startTargetServer({ name, network: this.environment.network, tls }));
    this.values.set("targetAuthority", JSON.stringify(issued.authority).slice(1, -1));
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
