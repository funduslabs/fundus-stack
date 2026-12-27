/**
 * @file Steps for a platform and a gateway of the scenario's own that
 * connect over mutual TLS with an internal authority of the scenario, and
 * for calls straight to that platform.
 */
import { Given, Then, When } from "@cucumber/cucumber";
import { createMtlsFetch, loadTlsIdentity, tlsFilesSchema } from "@fundusstack/server-sdk/mtls";
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { join } from "node:path";
import type { InternalCertificates } from "../../support/interfaces/InternalCertificates.ts";
import { testWayOut } from "../../support/wayOut/testWayOut.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { sendTlsRequest } from "../../support/http/sendTlsRequest.ts";
import { hostOf } from "../../support/service/hostOf.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { startAppPlatform } from "../../support/containers/startAppPlatform.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { writeInternalCertificates } from "../../support/service/writeInternalCertificates.ts";
import { scenarioStoresOf } from "../../support/installation/scenarioStoresOf.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

Given(
  "the platform and its gateway connect over mutual TLS",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const name = `mtls-${this.scenarioId}`;
    const certificates = await writeInternalCertificates(join(environment.runDirectory, name));
    const port = await findFreePort();
    const wayOutPort = await findFreePort();
    const platform = await startReplica(this, {
      name,
      port,
      isTls: true,
      configFile: writeTestConfig({
        ...environment,
        // Its own gateway: this platform does not trust the certificate of the shared one, and reads the manifests
        // of customer services too, as it shares its database with the shared platform.
        wayOutUrl: `https://${hostOf(`${name}-gateway`)}:${wayOutPort}`,
        servicePort: environment.service.port,
        ...scenarioStoresOf(this),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: {
          path: ["platform", "http", "tls"],
          value: { ...certificates.platform, authorityFile: certificates.authorityFile },
        },
      }),
      runDirectory: environment.runDirectory,
      network: environment.network,
    });
    await waitUntil(
      async () => {
        const answer = await sendTlsRequest({
          port,
          path: "/api/platform/v1/health/ready",
          authorityFile: certificates.authorityFile,
        }).catch(() => undefined);
        return answer?.response.status === 200 ? true : undefined;
      },
      { timeoutMs: 60_000, description: "the platform with mutual TLS to become ready" },
    );
    // An image of app-platform with a certificate of the scenario's authority, the only one its gateway trusts.
    const hostServer = await startAppPlatform({
      network: environment.network,
      name: `${name}-app-platform`,
      tls: { ...certificates.appPlatform, authorityFile: certificates.authorityFile },
    });
    this.hostServers.push(hostServer);
    const gateway = await startGateway({
      appPlatformUrl: hostServer.url,
      // All addresses: its certificate is for `localhost`, whichever address that is.
      wayOut: testWayOut({ port: wayOutPort }),
      ...(this.publicAuthorityFile === undefined
        ? {}
        : { environment: { NODE_EXTRA_CA_CERTS: this.publicAuthorityFile } }),
      name: `${name}-gateway`,
      port: await findFreePort(),
      platformUrl: `https://${platform.host}:${port}`,
      tls: { ...certificates.gateway, authorityFile: certificates.authorityFile },
      valkeyUrl: environment.valkey.networkUrl ?? environment.valkey.url,
      trustedNetworks: environment.trustedNetworks,
      telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpEndpoint },
      runDirectory: environment.runDirectory,
      network: environment.network,
    });
    this.replicas.push(gateway);
    await waitForReadiness(gateway.port);
    this.servicePort = gateway.port;
    this.internalTls = { certificates, platformPort: port };
    const caller = createMtlsFetch(identityOf(certificates));
    ok(caller, "No fetch over mutual TLS for the platform.");
    this.wayOut = { url: `https://localhost:${wayOutPort}`, fetch: caller.fetch };
  },
);

/** The identity with which a service, here the platform, calls the way out. */
function identityOf(certificates: InternalCertificates) {
  const identity = loadTlsIdentity({
    files: tlsFilesSchema.parse({ ...certificates.platform, authorityFile: certificates.authorityFile }),
    onReloadFailure: () => undefined,
  });
  ok(identity.isOk, "The certificate of the platform cannot be read.");
  return identity.value;
}

When(
  "a client with {string} sends GET {string} straight to the platform",
  async function (this: PlatformWorld, credential: string, path: string) {
    ok(this.internalTls, "The platform and its gateway must connect over mutual TLS.");
    const { certificates, platformPort } = this.internalTls;
    const clients: Readonly<Record<string, typeof certificates.gateway | undefined>> = {
      "no certificate": undefined,
      "the certificate of the gateway": certificates.gateway,
      "a certificate of another authority": certificates.stranger,
    };
    ok(Object.hasOwn(clients, credential), `Unknown client credential: ${credential}`);
    const client = clients[credential];
    const exchange = await sendTlsRequest({
      port: platformPort,
      path,
      authorityFile: certificates.authorityFile,
      ...(client === undefined ? {} : { client }),
    });
    this.exchanges.push(exchange);
  },
);

When(
  "a client sends GET {string} over plain HTTP straight to the platform",
  async function (this: PlatformWorld, path: string) {
    ok(this.internalTls, "The platform and its gateway must connect over mutual TLS.");
    const answer = await fetch(`http://127.0.0.1:${this.internalTls.platformPort}${path}`).catch(
      () => undefined,
    );
    this.values.set("plainHttpAnswer", answer === undefined ? "none" : String(answer.status));
  },
);

Then("the platform gives no answer over plain HTTP", function (this: PlatformWorld) {
  ok(
    this.values.get("plainHttpAnswer") === "none",
    `The platform answered ${this.values.get("plainHttpAnswer")}.`,
  );
});
