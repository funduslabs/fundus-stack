/**
 * @file `Given` steps on the service's telemetry: a baseline of a
 * Prometheus metric, since other scenarios of the run count too.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readPrometheusMetric } from "../../support/telemetry/readPrometheusMetric.ts";

Given(
  "I remember the Prometheus metric {string} with the labels {string} as {string}",
  async function (this: PlatformWorld, name: string, labelList: string, valueName: string) {
    const value = await readPrometheusMetric(this.environment.metricsUrl, name, labelList);
    this.values.set(valueName, String(value));
  },
);
