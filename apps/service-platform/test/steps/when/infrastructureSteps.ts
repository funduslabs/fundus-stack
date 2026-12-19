/**
 * @file `When` steps that change the infrastructure under the running
 * service: dependencies that stop answering, and extra replicas of the
 * service. The `After` hook undoes them.
 */
import { ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { createUuidV7 } from "@fundusstack/core";
import { findFreePort, useDatabase, waitUntil } from "@fundusstack/testing";
import { Given, When } from "@cucumber/cucumber";
import { EXCLUSIVE_TAG } from "../../support/exclusiveTag.ts";
import { containerOf } from "../../support/containerOf.ts";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { waitForEventBacklog } from "../../support/database/waitForEventBacklog.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { scenarioStoresOf } from "../../support/installation/scenarioStoresOf.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { setContainerPaused } from "../../support/setContainerPaused.ts";

When("{word} stops answering", async function (this: PlatformWorld, dependency: string) {
  ok(
    dependency !== "PostgreSQL" || this.runsAlone,
    `The workers share PostgreSQL: a scenario that pauses it needs the tag ${EXCLUSIVE_TAG}.`,
  );
  const container = containerOf(this, dependency);
  await setContainerPaused(container, "paused");
  this.pausedContainers.push(container);
});

When("{word} answers again", async function (this: PlatformWorld, dependency: string) {
  const container = containerOf(this, dependency);
  await setContainerPaused(container, "running");
  this.pausedContainers = this.pausedContainers.filter((paused) => paused !== container);
});

/**
 * Notes that a service with other operators than the run's starts on the
 * run's SpiceDB (not on a fresh installation's), which
 * removes the relationships of the operators it lacks from the shared
 * SpiceDB (and erases their sessions and authenticator apps in its
 * database), so that the cleanup of the scenario puts them back.
 */
function markOperatorsReconfigured(
  world: PlatformWorld,
  input: {
    readonly operatorSetup?: "no-operators" | "no-address";
    readonly removedOperators?: readonly string[];
  },
): void {
  if (world.installation !== undefined) return;
  if (input.operatorSetup !== "no-operators" && (input.removedOperators ?? []).length === 0) return;
  world.operatorsReconfigured = true;
  if (input.operatorSetup === "no-operators" && world.database === undefined)
    world.harnessOperatorErased = true;
}

/**
 * Starts replicas of the service on the scenario's fresh installation or
 * database (the run's when it has neither) at the same time; with `operatorSetup` they run
 * without operators, so each enables every installed product at its start.
 */
async function startReplicas(
  world: PlatformWorld,
  input: {
    readonly count: number;
    readonly operatorSetup?: "no-operators";
    readonly removedOperators?: readonly string[];
  },
): Promise<void> {
  const { environment } = world;
  markOperatorsReconfigured(world, input);
  const first = world.replicas.length + 1;
  const names = Array.from(
    { length: input.count },
    (_value, index) => `replica-${world.scenarioId}-${first + index}`,
  );
  await Promise.all(
    names.map(async (name) => {
      const configFile = writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        ...(input.operatorSetup === undefined ? {} : { operatorSetup: input.operatorSetup }),
        ...(input.removedOperators === undefined ? {} : { removedOperators: input.removedOperators }),
        ...scenarioStoresOf(world),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
      });
      // The server commands of a fresh installation run on its data stores.
      if (world.installation !== undefined) world.installationConfigFile = configFile;
      return startReplica(world, {
        name,
        port: await findFreePort(),
        configFile,
        runDirectory: environment.runDirectory,
        network: environment.network,
      });
    }),
  );
}

When(
  "the requests of the scenario go to a second replica of the service",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    await startReplicaBehindGateway(this, {
      name: `replica-${this.scenarioId}-${this.replicas.length + 1}`,
      config: {},
    });
  },
);

When("the replica stops", { timeout: 30_000 }, async function (this: PlatformWorld) {
  // Out of the scenario's replicas, so the clean-up does not stop it again.
  const replica = this.replicas.pop();
  ok(replica !== undefined, "The scenario started no replica.");
  await replica.stop();
  await waitUntil(
    () => readFileSync(replica.logFile, "utf8").includes('"msg":"service stopping"') || undefined,
    { timeoutMs: 5_000, description: "the replica's last log entries" },
  );
  this.values.set("stoppedReplicaLog", replica.logFile);
});

When(
  "{int} replicas of the service start on that database at the same time",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number) {
    await startReplicas(this, { count });
  },
);

When(
  "{int} replicas of the service without operators start on that database at the same time",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number) {
    await startReplicas(this, { count, operatorSetup: "no-operators" });
  },
);

/**
 * Starts a service of its own on the run's database with another operator
 * setup, behind a gateway of its own, and sends the requests of the scenario
 * to it from now on; its
 * addresses are those of the shared service, so the tenants of the scenario
 * are found there.
 */
async function startServiceWithOperatorSetup(
  world: PlatformWorld,
  operatorSetup: "no-operators" | "no-address",
): Promise<void> {
  markOperatorsReconfigured(world, { operatorSetup });
  // The first start without operators enables every installed product for every tenant the run created so far.
  await startReplicaBehindGateway(world, {
    name: `${operatorSetup}-${world.scenarioId}`,
    config: { operatorSetup },
    readyTimeoutMs: 120_000,
  });
  await waitForEventBacklog(world, 120_000);
}

Given("the service runs without operators", { timeout: 300_000 }, async function (this: PlatformWorld) {
  await startServiceWithOperatorSetup(this, "no-operators");
});

Given(
  "the service runs without an operator address",
  { timeout: 150_000 },
  async function (this: PlatformWorld) {
    await startServiceWithOperatorSetup(this, "no-address");
  },
);

Given(
  "the service runs with the public scheme {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, scheme: string) {
    // Its addresses are those of the shared service, so the tenants of the scenario are found there.
    await startReplicaBehindGateway(this, {
      name: `scheme-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "publicScheme"], value: scheme }] },
      readyTimeoutMs: 120_000,
    });
  },
);

Given(
  "the service runs with the setting {string} off",
  { timeout: 150_000 },
  async function (this: PlatformWorld, path: string) {
    // Its addresses are those of the shared service, so the tenants of the scenario are found there.
    await startReplicaBehindGateway(this, {
      name: `off-${this.scenarioId}`,
      config: { settings: [{ path: path.split("."), value: false }] },
      readyTimeoutMs: 120_000,
    });
  },
);

When(
  "the service is started with the setting {string} set to {string}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, path: string, value: string) {
    await startWithSetting(this, { path: path.split("."), value });
  },
);

When(
  "the service is started without the setting {string}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, path: string) {
    await startWithSetting(this, { path: path.split("."), value: undefined });
  },
);

/** Starts a replica with one setting changed, or left out with `undefined`, and remembers why it did not start. */
async function startWithSetting(
  world: PlatformWorld,
  setting: { readonly path: readonly string[]; readonly value: unknown },
): Promise<void> {
  const { environment } = world;
  const name = `setting-${world.scenarioId}`;
  try {
    await startReplica(world, {
      name,
      port: await findFreePort(),
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        ...scenarioStoresOf(world),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting,
      }),
      runDirectory: environment.runDirectory,
      network: environment.network,
    });
  } catch (error) {
    world.startFailure = error instanceof Error ? error.message : String(error);
  }
}

When(
  "a replica starts without the operator {string}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, alias: string) {
    await startReplicas(this, { count: 1, removedOperators: [requirePrincipal(this, alias).email] });
  },
);

When("a replica starts with every operator", { timeout: 60_000 }, async function (this: PlatformWorld) {
  await startReplicas(this, { count: 1 });
});

/** How long the replica of the race scenario starts while the lock is held, longer than its migrations and its read of the products. */
const REPLICA_START_WHILE_LOCKED_MS = 8_000;

When(
  "a replica starts while an operator disables the product {string} of the organization {string}",
  { timeout: 90_000 },
  async function (this: PlatformWorld, product: string, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const namespace = product.replaceAll("-", "_");
    await useDatabase(applicationUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
        // The lock of `lockTenantProducts`, which every change of the products of a tenant takes first.
        await transaction`select pg_advisory_xact_lock(hashtextextended(${`registry_enabled_product:${tenantId}`}, 0))`;
        await startReplicas(this, { count: 1 });
        const replica = this.replicas.at(-1);
        ok(replica !== undefined, "No replica started.");
        await sleep(REPLICA_START_WHILE_LOCKED_MS);
        const ready = await fetch(`http://127.0.0.1:${replica.port}/api/platform/v1/health/ready`).catch(
          () => undefined,
        );
        ok(ready?.ok !== true, "The replica was ready while an operator changed the products of the tenant.");
        await transaction`delete from platform.registry_enabled_product where tenant_id = ${tenantId} and product = ${product}`;
        const relationships = [
          { relation: `enabled_${namespace}`, subject: { type: "product", id: product } },
          { relation: "member", subject: { type: "service_account", id: product } },
        ];
        for (const { relation, subject } of relationships) {
          const payload = {
            kind: "relationshipDelete",
            filter: { resourceType: "tenant", resourceId: tenantId, relation, subject },
          };
          await transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${tenantId}, ${createUuidV7()}, ${transaction.json(payload)})`;
        }
      }),
    );
  },
);

When(
  "the row that enables the product {string} for the organization {string} is deleted",
  async function (this: PlatformWorld, product: string, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    await useDatabase(applicationUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
        await transaction`delete from platform.registry_enabled_product where tenant_id = ${tenantId} and product = ${product}`;
      }),
    );
  },
);
