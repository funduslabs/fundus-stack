/**
 * @file `Given` steps on the metrics of the mail queue: a baseline of a
 * counter over every platform of the scenario, since other scenarios count too.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readInstallationMetric } from "../../support/telemetry/readInstallationMetric.ts";

Given(
  "I remember the installation's Prometheus metric {string} with the labels {string} as {string}",
  async function (this: PlatformWorld, name: string, labelList: string, valueName: string) {
    this.values.set(valueName, String(await readInstallationMetric(this, name, labelList)));
  },
);
