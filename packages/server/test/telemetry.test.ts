import { createServer } from "node:http";
import { syncBuiltinESMExports } from "node:module";
import { type AddressInfo, connect } from "node:net";
import { createLogger, FundusError, type ILogEntry } from "@fundusstack/core";
import { defineHandler, H3, HTTPResponse } from "h3";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterEach, describe, expect, it } from "vitest";
import {
  createErrorHandler,
  createErrorMiddleware,
  createMemoryIdempotencyStore,
  createRequestFieldsMiddleware,
  createTelemetry,
  describeOperation,
  type IHttpApplication,
  type ITelemetry,
  type ICreateTelemetryArgs,
  telemetryConfigSchema,
} from "@fundusstack/server";

/** A stub OpenTelemetry collector that keeps the OTLP/HTTP JSON bodies it receives per path. */
interface StubCollector {
  readonly endpoint: string;
  readonly bodies: Map<string, unknown[]>;
  readonly tokens: Map<string, string | undefined>;
  readonly close: () => Promise<void>;
}

/** Span of an OTLP/JSON trace export, as far as the tests read it. */
interface ExportedSpan {
  readonly name: string;
  readonly traceId: string;
  readonly spanId: string;
  readonly parentSpanId?: string;
  readonly kind: number;
  readonly status?: { readonly code?: number };
  readonly attributes: readonly { readonly key: string; readonly value: Record<string, unknown> }[];
}

const cleanUps: (() => Promise<void>)[] = [];

afterEach(async () => {
  await Promise.all(cleanUps.splice(0).map((cleanUp) => cleanUp()));
});

/** Serves a stub collector with MSW, which fails on a request to anywhere else while it runs. */
function startCollector(): StubCollector {
  const endpoint = "http://127.0.0.1:8450";
  const bodies = new Map<string, unknown[]>();
  const tokens = new Map<string, string | undefined>();
  const server = setupServer(
    http.post(`${endpoint}/*`, async ({ request }) => {
      const { pathname } = new URL(request.url);
      const list = bodies.get(pathname) ?? [];
      list.push(await request.json());
      bodies.set(pathname, list);
      tokens.set(pathname, request.headers.get("x-token") ?? undefined);
      return HttpResponse.json({});
    }),
  );
  server.listen({ onUnhandledFrame: "error" });
  // The exporter reaches `node:http` through named ESM imports: let them follow MSW's patch.
  syncBuiltinESMExports();
  return {
    endpoint,
    bodies,
    tokens,
    close: async () => {
      server.close();
      syncBuiltinESMExports();
    },
  };
}

/** An h3 app wired like a Nitro service with telemetry. */
function createApp(telemetry: ITelemetry | undefined): { readonly app: H3; readonly entries: ILogEntry[] } {
  const entries: ILogEntry[] = [];
  const application: IHttpApplication = {
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "debug",
      sink: (entry) => entries.push(entry),
    }),
    idempotencyStore: createMemoryIdempotencyStore(),
    server: { shouldValidateResponses: true, trustedProxies: [] },
    ...(telemetry === undefined ? {} : { telemetry }),
  };
  const applicationOf = (): IHttpApplication => application;
  const app = new H3({ onError: createErrorHandler({ applicationOf }) });
  app.use(createRequestFieldsMiddleware({ applicationOf }));
  app.use(createErrorMiddleware({ applicationOf }));
  app.get(
    "/things/:id",
    defineHandler({
      middleware: [describeOperation({ operationId: "getThing" })],
      handler: (event) => {
        if (event.context.params?.["id"] === "missing") {
          throw new FundusError("not_found", "No such thing.", { status: 404 });
        }
        return { data: { type: "things", id: event.context.params?.["id"] } };
      },
    }),
  );
  app.get(
    "/unavailable",
    defineHandler({
      middleware: [describeOperation({ operationId: "unavailable" })],
      handler: () => new HTTPResponse("down", { status: 503 }),
    }),
  );
  app.get(
    "/broken",
    defineHandler({
      middleware: [describeOperation({ operationId: "broken" })],
      handler: () => {
        throw new Error("database gone");
      },
    }),
  );
  return { app, entries };
}

function startTelemetry(config: ICreateTelemetryArgs["config"]): ITelemetry {
  const telemetry = createTelemetry({
    config,
    build: { name: "demo", version: "1.2.3" },
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "error",
      sink: () => {},
    }),
  });
  cleanUps.push(telemetry.shutdown);
  return telemetry;
}

async function readMetrics(telemetry: ITelemetry): Promise<string> {
  const url = await telemetry.prometheusUrl;
  if (url === undefined) throw new Error("The Prometheus endpoint does not listen.");
  return (await fetch(url)).text();
}

/** Sends a request as raw bytes, so that targets `fetch` would refuse reach the server; returns the raw answer. */
function sendRawRequest(url: URL, request: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = connect(Number(url.port), url.hostname, () => socket.write(request));
    const chunks: Buffer[] = [];
    socket.on("data", (chunk: Buffer) => chunks.push(chunk));
    socket.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    socket.on("error", reject);
  });
}

function spansOf(collector: StubCollector): ExportedSpan[] {
  const exports = (collector.bodies.get("/v1/traces") ?? []) as {
    resourceSpans: { scopeSpans: { spans: ExportedSpan[] }[] }[];
  }[];
  return exports.flatMap((body) =>
    body.resourceSpans.flatMap((resource) => resource.scopeSpans.flatMap((scope) => scope.spans)),
  );
}

describe("telemetryConfigSchema", () => {
  it("opens the Prometheus endpoint by default and exports nothing until configured", () => {
    expect(telemetryConfigSchema.parse(undefined)).toEqual({ prometheus: { port: 9464, host: "0.0.0.0" } });
    expect(
      telemetryConfigSchema.parse({ otlp: { endpoint: "http://collector:4318" }, prometheus: {} }),
    ).toEqual({
      otlp: { endpoint: "http://collector:4318", headers: {}, exportInterval: 10_000, sampleRatio: 1 },
      prometheus: { port: 9464, host: "0.0.0.0" },
    });
    expect(
      telemetryConfigSchema.parse({ otlp: { endpoint: "https://otel.example/otlp", exportInterval: "1s" } }),
    ).toMatchObject({ otlp: { exportInterval: 1000 } });
    expect(telemetryConfigSchema.safeParse({ otlp: { endpoint: "ftp://collector" } }).success).toBe(false);
    expect(telemetryConfigSchema.safeParse({ otlp: { endpoint: "http://c", sampleRatio: 2 } }).success).toBe(
      false,
    );
    expect(telemetryConfigSchema.safeParse({ prometheus: { port: 70_000 } }).success).toBe(false);
    for (const otlp of [
      { endpoint: "http://c", exportInterval: "0ms" },
      { endpoint: "http://c", exportInterval: "30d" },
      { endpoint: "http://user:secret@collector:4318" },
      { endpoint: "http://collector:4318?token=secret" },
      { endpoint: "http://collector:4318#traces" },
      { endpoint: "http://collector:4318?" },
      { endpoint: "http://user:secret@[collector" },
    ]) {
      expect(telemetryConfigSchema.safeParse({ otlp }).success).toBe(false);
    }
  });
});

describe("createTelemetry", () => {
  it("continues the caller's trace in a span per operation and exports it over OTLP", async () => {
    const collector = startCollector();
    cleanUps.push(collector.close);
    const telemetry = createTelemetry({
      config: telemetryConfigSchema.parse({
        otlp: { endpoint: collector.endpoint, headers: { "x-token": "secret" } },
      }),
      build: { name: "demo", version: "1.2.3" },
      logger: createLogger({
        service: { name: "service-test", version: "0.0.0" },
        level: "error",
        sink: () => {},
      }),
    });
    const { app, entries } = createApp(telemetry);
    const response = await app.request("http://demo.test/things/1", {
      headers: { traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" },
    });
    expect(response.status).toBe(200);
    const [, traceId, spanId, flags] = (response.headers.get("traceresponse") ?? "").split("-");
    expect(traceId).toBe("4bf92f3577b34da6a3ce929d0e0e4736");
    expect(spanId).not.toBe("00f067aa0ba902b7");
    expect(flags).toBe("01");
    expect((await app.request("http://demo.test/broken")).status).toBe(500);
    await telemetry.shutdown();
    const spans = spansOf(collector);
    const getThing = spans.find((span) => span.name === "getThing");
    expect(getThing).toMatchObject({ traceId, spanId, parentSpanId: "00f067aa0ba902b7", kind: 2 });
    expect(getThing?.attributes).toEqual(
      expect.arrayContaining([
        { key: "http.request.method", value: { stringValue: "GET" } },
        { key: "http.response.status_code", value: { intValue: 200 } },
        { key: "fundus.operation_id", value: { stringValue: "getThing" } },
      ]),
    );
    expect(spans.flatMap((span) => span.attributes.map((attribute) => attribute.key))).not.toContain(
      "url.path",
    );
    expect(collector.tokens.get("/v1/traces")).toBe("secret");
    expect(collector.tokens.get("/v1/metrics")).toBe("secret");
    const broken = spans.find((span) => span.name === "broken");
    expect(broken?.parentSpanId).toBeUndefined();
    expect(broken?.status?.code).toBe(2);
    expect(broken?.attributes).toEqual(
      expect.arrayContaining([{ key: "error.type", value: { stringValue: "500" } }]),
    );
    // The log entries of a request carry the trace and span of its request span.
    expect(entries.find((entry) => entry.level === "error")).toMatchObject({
      traceId: broken?.traceId,
      spanId: broken?.spanId,
    });
    expect(collector.bodies.get("/v1/metrics")?.length).toBeGreaterThan(0);
  });

  it("keeps a caller's decision not to sample, and exports nothing without OTLP", async () => {
    const { app } = createApp(startTelemetry({}));
    const unsampled = await app.request("http://demo.test/things/1", {
      headers: { traceparent: "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-00" },
    });
    expect(unsampled.headers.get("traceresponse")).toMatch(
      /^00-4bf92f3577b34da6a3ce929d0e0e4736-[0-9a-f]{16}-00$/u,
    );
    const started = await app.request("http://demo.test/things/1", {
      headers: { traceparent: "00-invalid" },
    });
    expect(started.headers.get("traceresponse")).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/u);
  });

  it("serves request metrics per operation and the product's own on the Prometheus endpoint", async () => {
    const telemetry = startTelemetry(
      telemetryConfigSchema.parse({ prometheus: { port: 0, host: "127.0.0.1" } }),
    );
    const calls = telemetry.meter.createCounter("demo.calls", { description: "Calls of the demo." });
    calls.add(3, { "demo.kind": "test" });
    const { app } = createApp(telemetry);
    await app.request("http://demo.test/things/1");
    await app.request("http://demo.test/things/2");
    await app.request("http://demo.test/things/missing");
    await app.request("http://demo.test/broken");
    await app.request("http://demo.test/unavailable");
    await app.request("http://demo.test/nowhere", { method: "BREW" });
    const metrics = await readMetrics(telemetry);
    expect(metrics).toContain(
      'http_server_request_duration_count{http_request_method="GET",http_response_status_code="200",fundus_operation_id="getThing"} 2',
    );
    expect(metrics).toContain(
      'http_server_request_duration_count{http_request_method="GET",http_response_status_code="404",fundus_operation_id="getThing"} 1',
    );
    expect(metrics).toContain(
      'http_server_request_duration_count{http_request_method="GET",http_response_status_code="500",fundus_operation_id="broken",error_type="500"} 1',
    );
    expect(metrics).toContain(
      'http_server_request_duration_count{http_request_method="_OTHER",http_response_status_code="404"} 1',
    );
    expect(metrics).toContain(
      'http_server_request_duration_bucket{http_request_method="GET",http_response_status_code="200",fundus_operation_id="getThing",le="0.001"}',
    );
    expect(metrics).toContain(
      'http_server_request_duration_count{http_request_method="GET",http_response_status_code="503",fundus_operation_id="unavailable",error_type="503"} 1',
    );
    expect(metrics).toContain('demo_calls_total{demo_kind="test"} 3');
    expect(metrics).toContain('service_name="demo"');
    const url = new URL((await telemetry.prometheusUrl) ?? "");
    expect((await fetch(new URL("/other", url))).status).toBe(404);
    expect((await fetch(url, { method: "POST" })).status).toBe(404);
    expect(await sendRawRequest(url, "GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n")).toMatch(
      /^HTTP\/1\.1 404/u,
    );
    expect((await fetch(url)).status).toBe(200);
  });

  it("does not open the Prometheus endpoint after an immediate shutdown", async () => {
    const telemetry = createTelemetry({
      config: { prometheus: { port: 0, host: "127.0.0.1" } },
      build: { name: "demo", version: "1.2.3" },
      logger: createLogger({
        service: { name: "service-test", version: "0.0.0" },
        level: "error",
        sink: () => {},
      }),
    });
    await telemetry.shutdown();
    const url = await telemetry.prometheusUrl;
    if (url === undefined) return;
    await expect(fetch(url)).rejects.toThrow("fetch failed");
  });

  it("logs a Prometheus port that is taken and keeps running", async () => {
    const taken = createServer();
    await new Promise<void>((resolve) => taken.listen(0, "127.0.0.1", resolve));
    cleanUps.push(() => new Promise((resolve) => taken.close(() => resolve())));
    const entries: ILogEntry[] = [];
    const telemetry = createTelemetry({
      config: { prometheus: { port: (taken.address() as AddressInfo).port, host: "127.0.0.1" } },
      build: { name: "demo", version: "1.2.3" },
      logger: createLogger({
        service: { name: "service-test", version: "0.0.0" },
        level: "error",
        sink: (entry) => entries.push(entry),
      }),
    });
    cleanUps.push(telemetry.shutdown);
    expect(await telemetry.prometheusUrl).toBeUndefined();
    expect(entries[0]?.msg).toBe("prometheus endpoint failed");
    const { app } = createApp(telemetry);
    expect((await app.request("http://demo.test/things/1")).status).toBe(200);
  });
});
