import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  followOtelCollector,
  type IOtelCollector,
  startOtelCollector,
} from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";

/** Pulling the collector image can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 180_000;

let collector: IOtelCollector;

beforeAll(async () => {
  collector = await startOtelCollector({ receivers: 2 });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await collector?.container.stop();
});

/** Posts an OTLP/JSON export, as a service's exporter does. */
async function post(path: string, body: unknown, url = collector.url): Promise<void> {
  const response = await fetch(`${url}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  expect(response.status).toBe(200);
}

const attributes = [{ key: "http.route", value: { stringValue: "/api/platform/v1/version" } }];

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

describe("followOtelCollector", () => {
  it("reads only what its receiver received, from now on", async () => {
    const follower = await followOtelCollector({ containerId: collector.container.getId(), receiver: 1 });
    try {
      const span = (name: string) => ({
        resourceSpans: [
          {
            scopeSpans: [
              {
                spans: [
                  {
                    traceId: "5b8efff798038103d269b633813fc60c",
                    spanId: "eee19b7ec3c1b175",
                    name,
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
      const second = `http://${collector.container.getHost()}:${collector.container.getMappedPort(4319)}`;
      await post("/v1/traces", span("of the first worker"));
      await post("/v1/traces", span("of the second worker"), second);
      await waitUntil(() => follower.spans()[0], {
        timeoutMs: 10_000,
        description: "the second worker's span",
      });
      await waitUntil(() => collector.spans().length >= 2 || undefined, {
        timeoutMs: 10_000,
        description: "both spans at the collector",
      });
      expect(follower.spans().map((received) => received.name)).toEqual(["of the second worker"]);
      follower.clear();
      expect(follower.spans()).toEqual([]);
    } finally {
      follower.stop();
    }
  });
});
