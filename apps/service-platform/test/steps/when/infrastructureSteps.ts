/**
 * @file `When` steps that change the infrastructure under the running
 * service: dependencies that stop answering, and extra replicas of the
 * service. The `After` hook undoes them.
 */
import { When } from "@cucumber/cucumber";
import { containerOf } from "../../support/containerOf.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { findFreePort } from "../../support/service/findFreePort.ts";
import { startService } from "../../support/service/startService.ts";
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

When(
  "{int} replicas of the service start on that database at the same time",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number) {
    const { environment } = this;
    const names = Array.from({ length: count }, (_value, index) => `replica-${this.scenarioId}-${index + 1}`);
    this.replicas = await Promise.all(
      names.map(async (name) =>
        startService({
          name,
          port: await findFreePort(),
          configFile: writeTestConfig({
            ...environment,
            ...(this.database === undefined ? {} : { database: this.database }),
            directory: environment.runDirectory,
            fileName: `${name}.yaml`,
          }),
          runDirectory: environment.runDirectory,
          v8CoverageDirectory: environment.v8CoverageDirectory,
        }),
      ),
    );
  },
);
