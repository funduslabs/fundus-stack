/**
 * @file `Given` steps of a platform with a short deletion period (and
 * reminder period) on the scenario's fresh installation, so a final deletion
 * and the operators' reminder are reached through the API alone, and of a
 * tenant or demo its operator created there.
 */
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import { demoServiceSettings } from "../../support/demos/demoServiceSettings.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { WriteTestConfigInput } from "../../support/interfaces/WriteTestConfigInput.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** A tenant as `POST` and `GET /tenants/{id}` return it. */
interface TenantDocument {
  readonly data: {
    readonly id: string;
    readonly attributes: { readonly slug: string; readonly host: string; readonly status: string };
  };
}

/**
 * Starts the scenario's own service on its fresh installation with these
 * durations and further settings, and sends everything there from now on.
 */
async function runWithDurations(
  world: PlatformWorld,
  durations: Readonly<Record<string, string>>,
  further: NonNullable<WriteTestConfigInput["settings"]> = [],
): Promise<void> {
  ok(world.installation !== undefined, "Short durations need Given a fresh installation.");
  await startReplicaBehindGateway(world, {
    name: `deletion-${world.scenarioId}`,
    config: {
      settings: [
        ...further,
        ...Object.entries(durations).map(([name, value]) => ({
          path: ["platform", "durations", name],
          value,
        })),
      ],
    },
    readyTimeoutMs: 120_000,
    // Its own addresses, so its operator address answers the requests sent to its gateway.
    gatewayPort: await findFreePort(),
  });
  const gateway = world.replicas[0];
  ok(gateway !== undefined, "The service has no gateway.");
  const { identity } = world.environment;
  // Sign-ins and the harness helpers go to this service from now on, where the harness operator has
  // a session of its own: the one of the run's service stays for the other scenarios.
  world.environment = {
    ...world.environment,
    service: gateway,
    identity: {
      harnessOperator: { ...identity.harnessOperator, client: createTestClient(), sessionExpiresAt: 0 },
      // The count of the run, not a copy: an address claimed twice runs into the limit of sign-ins per address.
      get claimedOperators() {
        return identity.claimedOperators;
      },
      set claimedOperators(count) {
        identity.claimedOperators = count;
      },
    },
  };
}

Given(
  "the service runs on that installation with the deletion period {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, period: string) {
    await runWithDurations(this, { deletionPeriod: period });
  },
);

Given(
  "the service runs on that installation with the deletion period {string} and reminders every {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, period: string, reminder: string) {
    await runWithDurations(this, { deletionPeriod: period, deletionReminder: reminder });
  },
);

Given(
  "the service runs on that installation with reminders every {string} and the operators' mails in {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, reminder: string, language: string) {
    await runWithDurations(this, { deletionPeriod: "30d", deletionReminder: reminder }, [
      { path: ["platform", "mail", "operatorLanguage"], value: language },
    ]);
  },
);

Given(
  "the service runs on that installation with the manifests read every {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, refresh: string) {
    await runWithDurations(this, { manifestRefresh: refresh });
  },
);

Given(
  "the service runs on that installation with a service for demos and reminders every {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, reminder: string) {
    await runWithDurations(this, { deletionPeriod: "30d", deletionReminder: reminder }, [
      ...demoServiceSettings(),
      { path: ["platform", "internalAddress"], value: "platform.internal:3000" },
    ]);
  },
);

Given(
  /^"([^"]+)" created the (tenant|demo) "([^"]+)"$/u,
  async function (this: PlatformWorld, operator: string, kind: string, alias: string) {
    const { client } = requirePrincipal(this, operator);
    const demo = kind === "demo" ? { isDemo: true, expiresAt: "2099-01-01T00:00:00.000Z" } : {};
    const slug = `${alias}-${this.scenarioId}`;
    const created = (await callAsClient({
      environment: this.environment,
      client,
      method: "POST",
      host: testBaseHost,
      path: "/api/platform/v1/tenants",
      body: {
        data: {
          type: "tenants",
          attributes: {
            name: alias,
            slug,
            ownerEmail: `${alias}-owner.${this.scenarioId}@mail.test`,
            ...demo,
          },
        },
      },
      expectedStatus: 201,
    })) as TenantDocument;
    const { id } = created.data;
    // The outbox finishes the setup of the tenant; the deletion needs it active.
    const tenant = await waitUntil(
      async () => {
        const read = (await callAsClient({
          environment: this.environment,
          client,
          method: "GET",
          host: testBaseHost,
          path: `/api/platform/v1/tenants/${id}`,
          expectedStatus: 200,
        })) as TenantDocument;
        return read.data.attributes.status === "active" ? read : undefined;
      },
      { timeoutMs: 15_000, description: `tenant ${alias} to be active` },
    );
    const { host } = tenant.data.attributes;
    this.tenants.set(alias, { id, alias, slug, host });
    this.values.set(`${alias}.id`, id);
    this.values.set(`${alias}.host`, host);
  },
);
