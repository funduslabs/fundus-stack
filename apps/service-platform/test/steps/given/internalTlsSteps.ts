/**
 * @file Steps for a platform and a gateway of the scenario's own that
 * connect over mutual TLS with an internal authority of the scenario, and
 * for calls straight to that platform.
 */
import { Given, Then, When } from "@cucumber/cucumber";
import { findFreePort, waitUntil } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { join } from "node:path";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { sendTlsRequest } from "../../support/http/sendTlsRequest.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { writeInternalCertificates } from "../../support/service/writeInternalCertificates.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

Given(
  "the platform and its gateway connect over mutual TLS",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const name = `mtls-${this.scenarioId}`;
    const certificates = await writeInternalCertificates(join(environment.runDirectory, name));
    const port = await findFreePort();
    await startReplica(this, {
      name,
      port,
      isTls: true,
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        ...(this.database === undefined ? {} : { database: this.database }),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: {
          path: ["platform", "http", "tls"],
          value: { ...certificates.platform, authorityFile: certificates.authorityFile },
        },
      }),
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
    });
    await waitUntil(
      async () => {
        const answer = await sendTlsRequest({
          port,
          path: "/health/ready",
          authorityFile: certificates.authorityFile,
        }).catch(() => undefined);
        return answer?.response.status === 200 ? true : undefined;
      },
      { timeoutMs: 60_000, description: "the platform with mutual TLS to become ready" },
    );
    const gateway = await startGateway({
      name: `${name}-gateway`,
      port: await findFreePort(),
      platformPort: port,
      platformUrl: `https://localhost:${port}`,
      tls: { ...certificates.gateway, authorityFile: certificates.authorityFile },
      valkeyUrl: environment.valkey.url,
      telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpCollector.url },
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
    });
    this.replicas.push(gateway);
    await waitForReadiness(gateway.port);
    this.servicePort = gateway.port;
    this.internalTls = { certificates, platformPort: port };
  },
);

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
