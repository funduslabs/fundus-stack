import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type IOtelCollector, startOtelCollector, waitUntil } from "@fundusstack/testing";

/** Pulling the collector image can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 180_000;

let collector: IOtelCollector;

beforeAll(async () => {
  collector = await startOtelCollector();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await collector?.container.stop();
});

/** Posts an OTLP/JSON export, as a service's exporter does. */
async function post(path: string, body: unknown): Promise<void> {
  const response = await fetch(`${collector.url}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  expect(response.status).toBe(200);
}

const attributes = [{ key: "fundus.operation_id", value: { stringValue: "getVersion" } }];

describe("startOtelCollector", () => {
  it("keeps the spans and metric points it receives until it is cleared", async () => {
    await post("/v1/traces", {
      resourceSpans: [
        {
          scopeSpans: [
            {
              spans: [
                {
                  traceId: "5b8efff798038103d269b633813fc60c",
                  spanId: "eee19b7ec3c1b174",
                  name: "getVersion",
                  kind: 2,
                  startTimeUnixNano: "1",
                  endTimeUnixNano: "2",
                  attributes,
                },
              ],
            },
          ],
        },
      ],
    });
    await post("/v1/metrics", {
      resourceMetrics: [
        {
          scopeMetrics: [
            {
              metrics: [
                {
                  name: "http.server.request.duration",
                  sum: {
                    dataPoints: [{ asInt: "1", timeUnixNano: "2", attributes }],
                    aggregationTemporality: 2,
                  },
                },
              ],
            },
          ],
        },
      ],
    });
    const span = await waitUntil(() => collector.spans()[0], { timeoutMs: 10_000, description: "the span" });
    expect(span).toMatchObject({ name: "getVersion", spanId: "eee19b7ec3c1b174", attributes });
    await waitUntil(() => collector.metricPoints()[0], {
      timeoutMs: 10_000,
      description: "the metric point",
    });
    expect(collector.metricPoints()).toEqual([{ name: "http.server.request.duration", attributes }]);
    collector.clear();
    expect(collector.spans()).toEqual([]);
    expect(collector.metricPoints()).toEqual([]);
  });
});
