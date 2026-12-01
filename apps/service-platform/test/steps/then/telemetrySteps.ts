/**
 * @file `Then` steps on the service's telemetry: the Prometheus endpoint
 * on its own port and the spans the stub OTLP collector received.
 */
import { interpolate, requireLastExchange, waitUntil } from "@funduslabs/testing";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { sumPrometheusSamples } from "../../support/telemetry/sumPrometheusSamples.ts";

Then(
  "the Prometheus metric {string} with the labels {string} is at least {int}",
  async function (this: PlatformWorld, name: string, labelList: string, minimum: number) {
    const labels = new Map(
      labelList.split(",").map((pair) => {
        const [key = "", value = ""] = pair.split("=");
        return [key.trim(), value.trim()];
      }),
    );
    const response = await fetch(this.environment.metricsUrl);
    strictEqual(response.status, 200);
    const text = await response.text();
    const sum = sumPrometheusSamples(text, name, labels);
    ok(sum >= minimum, `${name}{${labelList}} is ${sum}, expected at least ${minimum}:\n${text}`);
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

Then("the OTLP collector receives metrics", async function (this: PlatformWorld) {
  await waitUntil(() => (this.environment.otlpCollector.metricExports() > 0 ? true : undefined), {
    timeoutMs: 5_000,
    description: "a metric export",
  });
});

Then(
  "the stub product request header {string} is the response header {string}",
  function (this: PlatformWorld, productHeader: string, responseHeader: string) {
    const expected = requireLastExchange(this).response.headers[responseHeader.toLowerCase()];
    ok(expected, `The response has no ${responseHeader} header.`);
    strictEqual(this.lastProductRequest?.headers[productHeader.toLowerCase()], expected);
  },
);
