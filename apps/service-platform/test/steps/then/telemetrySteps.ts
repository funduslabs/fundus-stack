/**
 * @file `Then` steps on the service's telemetry: the Prometheus endpoint
 * on its own port and the spans and metrics the stub OTLP collector received.
 */
import { interpolate, requireLastExchange, waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { publicPortLabels } from "../../support/telemetry/publicPortLabels.ts";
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
  "the gateway's Prometheus metric {string} of its public port with the labels {string} grew by {int} since {string}",
  async function (this: PlatformWorld, name: string, labelList: string, growth: number, valueName: string) {
    const before = Number(this.values.get(valueName));
    ok(!Number.isNaN(before), `No baseline "${valueName}" was remembered.`);
    const after = await readPrometheusMetric(
      this.environment.gatewayMetricsUrl,
      name,
      publicPortLabels(this, labelList),
    );
    strictEqual(after - before, growth, `${name}{${labelList}} went from ${before} to ${after}.`);
  },
);

Then("the Prometheus endpoint shows no {string}", async function (this: PlatformWorld, text: string) {
  const response = await fetch(this.environment.metricsUrl);
  ok(!(await response.text()).includes(text), `The Prometheus endpoint shows "${text}".`);
});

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

/** Waits for a span of a trace by name, and for one of these the parent and a link to it. */
async function receiveLinkedSpan(
  world: PlatformWorld,
  input: { readonly name: string; readonly traceId: string; readonly parent?: string },
): Promise<void> {
  const traceId = interpolate(input.traceId, world.values);
  const span = await waitUntil(
    () =>
      world.environment.otlpCollector
        .spans()
        .find(
          (candidate) =>
            candidate.traceId === traceId &&
            candidate.name === input.name &&
            (input.parent === undefined || candidate.parentSpanId === input.parent),
        ),
    { timeoutMs: 10_000, description: `the span ${input.name} of the trace ${traceId}` },
  );
  ok(span.parentSpanId, `The span ${input.name} has no parent.`);
  ok(
    span.links?.some((link) => link.traceId === traceId && link.spanId === span.parentSpanId),
    `The span ${input.name} does not link to its parent ${span.parentSpanId}.`,
  );
}

Then(
  "the OTLP collector receives the span {string} of the trace {string} with a link to its parent",
  async function (this: PlatformWorld, name: string, traceId: string) {
    await receiveLinkedSpan(this, { name, traceId });
  },
);

Then(
  "the OTLP collector receives the span {string} of the trace {string} with the parent {string} and a link to it",
  async function (this: PlatformWorld, name: string, traceId: string, parent: string) {
    await receiveLinkedSpan(this, { name, traceId, parent });
  },
);

Then(
  "the OTLP collector receives the metric {string} of the route {string}",
  async function (this: PlatformWorld, name: string, route: string) {
    await waitUntil(
      () =>
        this.environment.otlpCollector
          .metricPoints()
          .find(
            (point) =>
              point.name === name &&
              point.attributes.some(
                (attribute) => attribute.key === "http.route" && attribute.value["stringValue"] === route,
              ),
          ),
      { timeoutMs: 5_000, description: `${name} of ${route}` },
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
