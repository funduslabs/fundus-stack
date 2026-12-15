/**
 * @file `Then` steps on the service's telemetry: the Prometheus endpoint
 * on its own port and the spans and metrics the stub OTLP collector received.
 */
import { interpolate, requireLastExchange, waitUntil } from "@fundusstack/testing";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readPrometheusMetric } from "../../support/telemetry/readPrometheusMetric.ts";

Then(
  "the Prometheus metric {string} with the labels {string} grew by {int} since {string}",
  async function (this: PlatformWorld, name: string, labelList: string, growth: number, valueName: string) {
    const before = Number(this.values.get(valueName));
    ok(!Number.isNaN(before), `No baseline "${valueName}" was remembered.`);
    const after = await readPrometheusMetric(this.environment.metricsUrl, name, labelList);
    strictEqual(after - before, growth, `${name}{${labelList}} went from ${before} to ${after}.`);
  },
);

Then(
  "the gateway's Prometheus metric {string} with the labels {string} grew by {int} since {string}",
  async function (this: PlatformWorld, name: string, labelList: string, growth: number, valueName: string) {
    const before = Number(this.values.get(valueName));
    ok(!Number.isNaN(before), `No baseline "${valueName}" was remembered.`);
    const after = await readPrometheusMetric(this.environment.gatewayMetricsUrl, name, labelList);
    strictEqual(after - before, growth, `${name}{${labelList}} went from ${before} to ${after}.`);
  },
);

Then(
  "the OTLP collector receives the span {string} of the response's trace with the parent {string}",
  async function (this: PlatformWorld, name: string, parent: string) {
    const [, traceId, spanId] = (requireLastExchange(this).response.headers["traceresponse"] ?? "").split(
      "-",
    );
    const span = await waitUntil(
      () =>
        this.environment.otlpCollector
          .spans()
          .find((candidate) => candidate.traceId === traceId && candidate.spanId === spanId),
      { timeoutMs: 5_000, description: `the span ${spanId} of the trace ${traceId}` },
    );
    strictEqual(span.name, name);
    strictEqual(span.parentSpanId ?? "", interpolate(parent, this.values));
  },
);

Then(
  "the OTLP collector receives the metric {string} of the operation {string}",
  async function (this: PlatformWorld, name: string, operationId: string) {
    await waitUntil(
      () =>
        this.environment.otlpCollector
          .metricPoints()
          .find(
            (point) =>
              point.name === name &&
              point.attributes.some(
                (attribute) =>
                  attribute.key === "fundus.operation_id" && attribute.value["stringValue"] === operationId,
              ),
          ),
      { timeoutMs: 5_000, description: `${name} of ${operationId}` },
    );
  },
);

Then(
  "the stub product request header {string} is the response header {string}",
  function (this: PlatformWorld, productHeader: string, responseHeader: string) {
    const expected = requireLastExchange(this).response.headers[responseHeader.toLowerCase()];
    ok(expected, `The response has no ${responseHeader} header.`);
    strictEqual(this.lastProductRequest?.headers[productHeader.toLowerCase()], expected);
  },
);
