/**
 * @file `Given` steps for a gateway of the scenario's own in front of a stub
 * platform, which records what the gateway sends, and for the session ID
 * the gateway exchanges.
 */
import { After, Given } from "@cucumber/cucumber";
import { SESSION_COOKIE_NAMES } from "@fundusstack/server";
import { findFreePort } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendHttpsRequest } from "../../support/http/sendHttpsRequest.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { startStubPlatform } from "../../stubs/startStubPlatform.ts";

Given("a gateway in front of a stub platform", async function (this: PlatformWorld) {
  const { environment } = this;
  const platform = await startStubPlatform();
  this.stubPlatform = platform;
  const gateway = await startGateway({
    // Without mutual TLS, like its stub platform.
    appPlatformUrl: environment.plainHostServer.url,
    name: `stub-${this.scenarioId}-gateway`,
    port: await findFreePort(),
    platformUrl: platform.url,
    valkeyUrl: environment.valkey.networkUrl ?? environment.valkey.url,
    trustedNetworks: environment.trustedNetworks,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpCollector.url },
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  this.replicas.push(gateway);
  await waitForReadiness(gateway.port);
  this.servicePort = gateway.port;
});

Given(
  "I remember the session of {string} in {string} as {string}",
  function (this: PlatformWorld, alias: string, tenant: string, name: string) {
    const { host } = requireTenant(this, tenant);
    const session = requirePrincipal(this, alias).client.cookies.get(host)?.get(SESSION_COOKIE_NAMES.user);
    ok(session !== undefined, `"${alias}" has no session in "${tenant}".`);
    this.values.set(name, session);
  },
);

Given(
  "{string} carries the gateway's JWT for the session of {string} in {string}",
  async function (this: PlatformWorld, alias: string, owner: string, tenant: string) {
    const { host } = requireTenant(this, tenant);
    const session = requirePrincipal(this, owner).client.cookies.get(host)?.get(SESSION_COOKIE_NAMES.user);
    ok(session !== undefined, `"${owner}" has no session in "${tenant}".`);
    const { certificates, platform } = this.environment;
    const answer = await sendHttpsRequest({
      port: platform.port,
      // A bare host name is reached at `host:port`, as `sendClientRequest` sends it.
      host: host.includes(":") ? host : `${host}:${platform.port}`,
      method: "POST",
      path: "/api/platform/v1/auth/oauth/token",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
        client_id: "service-gateway",
        subject_token: session,
        subject_token_type: "urn:fundus:params:oauth:token-type:session_id",
        audience: "platform",
      }).toString(),
      tls: { authorityFile: certificates.authorityFile, client: certificates.gateway },
    });
    const token = (answer.json as { readonly access_token?: unknown } | undefined)?.access_token;
    ok(answer.status === 200 && typeof token === "string", `The token exchange answered ${answer.status}.`);
    this.principals.set(alias, {
      alias,
      email: requirePrincipal(this, owner).email,
      headers: { authorization: `Bearer ${token}` },
      client: createTestClient(),
    });
  },
);

After(async function (this: PlatformWorld) {
  await this.stubPlatform?.close();
});
