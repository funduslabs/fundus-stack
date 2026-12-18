/**
 * @file Steps for a platform of the scenario's own that also answers at an
 * internal address (`platform.internalAddress`) over mutual TLS, and for
 * the calls of a service straight to that address.
 */
import { Given, When } from "@cucumber/cucumber";
import { findFreePort, interpolate, useDatabase, waitUntil } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { join } from "node:path";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { sendTlsRequest } from "../../support/http/sendTlsRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { writeInternalCertificates } from "../../support/service/writeInternalCertificates.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

Given(
  "the platform also answers at its internal address over mutual TLS",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const name = `internal-${this.scenarioId}`;
    const certificates = await writeInternalCertificates(join(environment.runDirectory, name));
    const port = await findFreePort();
    await startReplica(this, {
      name,
      port,
      isTls: true,
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        settings: [
          {
            path: ["platform", "http", "tls"],
            value: { ...certificates.platform, authorityFile: certificates.authorityFile },
          },
          { path: ["platform", "internalAddress"], value: `localhost:${port}` },
          // The tenants of the test run are served over plain HTTP.
          { path: ["platform", "publicScheme"], value: "http" },
        ],
      }),
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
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
      { timeoutMs: 60_000, description: "the platform with its internal address to become ready" },
    );
    this.internalTls = { certificates, platformPort: port };
  },
);

When(
  "a service sends {word} {string} to the internal address",
  async function (this: PlatformWorld, method: string, path: string) {
    ok(this.internalTls, "The platform must answer at its internal address.");
    const { certificates, platformPort } = this.internalTls;
    const headers = Object.fromEntries(
      Object.entries(this.pendingRequest.headers).map(([name, value]) => [
        name,
        interpolate(value, this.values),
      ]),
    );
    const body =
      this.pendingRequest.body === undefined ? undefined : interpolate(this.pendingRequest.body, this.values);
    const exchange = await sendTlsRequest({
      port: platformPort,
      method,
      path: interpolate(path, this.values),
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/vnd.api+json" }),
        ...headers,
      },
      ...(body === undefined ? {} : { body }),
      authorityFile: certificates.authorityFile,
      client: certificates.gateway,
    });
    this.exchanges.push(exchange);
    this.pendingRequest = { headers: {} };
  },
);

Given(
  "the address of the organization {string} changed to {string}",
  async function (this: PlatformWorld, alias: string, host: string) {
    const tenant = requireTenant(this, alias);
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`update platform.tenancy_tenant set host = ${interpolate(host, this.values)} where id = ${tenant.id}`,
    );
  },
);
