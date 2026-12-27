/**
 * @file `When` steps that change the infrastructure under the running
 * service: dependencies that stop answering, and extra replicas of the
 * service. The `After` hook undoes them.
 */
import { ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { Given, When } from "@cucumber/cucumber";
import { EXCLUSIVE_TAG } from "../../support/exclusiveTag.ts";
import { containerOf } from "../../support/containerOf.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { scenarioStoresOf } from "../../support/installation/scenarioStoresOf.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";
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
 * Fails unless the scenario has a fresh installation: a service with
 * other operators than the run's brings the operators of its SpiceDB and
 * database in line with its configuration at its start, which on the
 * run's data stores would take the operators from every other scenario.
 */
function requireOwnStores(world: PlatformWorld): void {
  ok(
    world.installation !== undefined,
    "A service with other operators starts on a fresh installation: add Given a fresh installation.",
  );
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
  },
): Promise<void> {
  const { environment } = world;
  if (input.operatorSetup !== undefined) requireOwnStores(world);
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
 * Starts a service of its own on the scenario's fresh installation with
 * operators but no operator address, behind a gateway of its own, and sends
 * the requests of the scenario to it from now on.
 */
Given(
  "the service runs without an operator address",
  { timeout: 150_000 },
  async function (this: PlatformWorld) {
    requireOwnStores(this);
    await startReplicaBehindGateway(this, {
      name: `no-address-${this.scenarioId}`,
      config: { operatorSetup: "no-address" },
      readyTimeoutMs: 120_000,
    });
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

Given(
  "the service runs with the setting {string} set to {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, path: string, value: string) {
    // Its addresses are those of the shared service, so the tenants of the scenario are found there.
    await startReplicaBehindGateway(this, {
      name: `set-${this.scenarioId}`,
      config: { settings: [{ path: path.split("."), value }] },
      readyTimeoutMs: 120_000,
    });
  },
);

Given(
  "the service runs with the setting {string} set to the JSON {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, path: string, json: string) {
    // Its addresses are those of the shared service, so the tenants of the scenario are found there.
    await startReplicaBehindGateway(this, {
      name: `json-${this.scenarioId}`,
      config: { settings: [{ path: path.split("."), value: JSON.parse(json) as unknown }] },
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
  "the service is started with the setting {string} set to the JSON {string}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, path: string, json: string) {
    await startWithSetting(this, { path: path.split("."), value: JSON.parse(json) as unknown });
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
