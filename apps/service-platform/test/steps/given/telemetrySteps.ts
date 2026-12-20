/**
 * @file `Given` steps on the service's telemetry: a baseline of a
 * Prometheus metric, since other scenarios of the run count too.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { publicPortLabels } from "../../support/telemetry/publicPortLabels.ts";
import { readPrometheusMetric } from "../../support/telemetry/readPrometheusMetric.ts";

Given(
  "I remember the Prometheus metric {string} with the labels {string} as {string}",
  async function (this: PlatformWorld, name: string, labelList: string, valueName: string) {
    const value = await readPrometheusMetric(this.environment.metricsUrl, name, labelList);
    this.values.set(valueName, String(value));
  },
);

Given(
  "I remember the gateway's Prometheus metric {string} of its public port with the labels {string} as {string}",
  async function (this: PlatformWorld, name: string, labelList: string, valueName: string) {
    const value = await readPrometheusMetric(
      this.environment.gatewayMetricsUrl,
      name,
      publicPortLabels(this, labelList),
    );
    this.values.set(valueName, String(value));
  },
);
