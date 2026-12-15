/**
 * @file `When` steps that change the infrastructure under the running
 * service: dependencies that stop answering, and extra replicas of the
 * service. The `After` hook undoes them.
 */
import { ok } from "node:assert/strict";
import { findFreePort } from "@fundusstack/testing";
import { Given, When } from "@cucumber/cucumber";
import { containerOf } from "../../support/containerOf.ts";
import { waitForEventBacklog } from "../../support/database/waitForEventBacklog.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startService } from "../../support/service/startService.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";
import { setContainerPaused } from "../../support/setContainerPaused.ts";

When("{word} stops answering", async function (this: PlatformWorld, dependency: string) {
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
 * Starts replicas of the service on the scenario's database (the run's
 * when it created none) at the same time; with `operatorSetup` they run
 * without operators, so each enables every installed product at its start.
 */
async function startReplicas(
  world: PlatformWorld,
  input: { readonly count: number; readonly operatorSetup?: "no-operators" },
): Promise<void> {
  const { environment } = world;
  const first = world.replicas.length + 1;
  const names = Array.from(
    { length: input.count },
    (_value, index) => `replica-${world.scenarioId}-${first + index}`,
  );
  const started = await Promise.all(
    names.map(async (name) =>
      startService({
        name,
        port: await findFreePort(),
        configFile: writeTestConfig({
          ...environment,
          servicePort: environment.service.port,
          ...(input.operatorSetup === undefined ? {} : { operatorSetup: input.operatorSetup }),
          ...(world.database === undefined ? {} : { database: world.database }),
          directory: environment.runDirectory,
          fileName: `${name}.yaml`,
        }),
        runDirectory: environment.runDirectory,
        v8CoverageDirectory: environment.v8CoverageDirectory,
      }),
    ),
  );
  world.replicas.push(...started);
}

When(
  "the requests of the scenario go to a second replica of the service",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    await startReplicas(this, { count: 1 });
    const replica = this.replicas.at(-1);
    ok(replica !== undefined, "No replica started.");
    await waitForReadiness(replica.port);
    this.servicePort = replica.port;
  },
);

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
 * setup and sends the requests of the scenario to it from now on; its
 * addresses are those of the shared service, so the tenants of the scenario
 * are found there.
 */
async function startServiceWithOperatorSetup(
  world: PlatformWorld,
  operatorSetup: "no-operators" | "no-address",
): Promise<void> {
  const { environment } = world;
  const name = `${operatorSetup}-${world.scenarioId}`;
  const service = await startService({
    name,
    port: await findFreePort(),
    configFile: writeTestConfig({
      ...environment,
      servicePort: environment.service.port,
      operatorSetup,
      ...(world.database === undefined ? {} : { database: world.database }),
      directory: environment.runDirectory,
      fileName: `${name}.yaml`,
    }),
    runDirectory: environment.runDirectory,
    v8CoverageDirectory: environment.v8CoverageDirectory,
  });
  world.replicas.push(service);
  // The first start without operators enables every installed product for every tenant the run created so far.
  await waitForReadiness(service.port, 120_000);
  await waitForEventBacklog(world, 120_000);
  world.servicePort = service.port;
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

When(
  "the service is started with the setting {string} set to {string}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, path: string, value: string) {
    const { environment } = this;
    const name = `setting-${this.scenarioId}`;
    try {
      const service = await startService({
        name,
        port: await findFreePort(),
        configFile: writeTestConfig({
          ...environment,
          servicePort: environment.service.port,
          ...(this.database === undefined ? {} : { database: this.database }),
          directory: environment.runDirectory,
          fileName: `${name}.yaml`,
          setting: { path: path.split("."), value },
        }),
        runDirectory: environment.runDirectory,
        v8CoverageDirectory: environment.v8CoverageDirectory,
      });
      this.replicas.push(service);
    } catch (error) {
      this.startFailure = error instanceof Error ? error.message : String(error);
    }
  },
);
