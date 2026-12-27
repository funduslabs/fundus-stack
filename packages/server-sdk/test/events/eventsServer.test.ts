import { once } from "node:events";
import { createServer } from "node:http";
import { syncBuiltinESMExports } from "node:module";
import type { AddressInfo } from "node:net";
import { createLogger, type ILogEntry, ok } from "@fundusstack/platform-sdk/core";
import { http, HttpResponse } from "msw";
import { type SetupServer, setupServer } from "msw/node";
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from "@opentelemetry/sdk-trace";
import { describe, expect, it } from "vitest";
import {
  createWebhookSecret,
  isForbiddenAddress,
  postWebhook,
  signWebhook,
  verifyWebhookSignature,
} from "@fundusstack/server-sdk/webhooks";
import {
  defineOutbox,
  dispatchOutboxMessage,
  exponentialBackoff,
  outboxTableSql,
  platformEventTarget,
  startPollingWorker,
} from "@fundusstack/server-sdk/events";

/** A logger that keeps its entries. */
function recordingLogger(): {
  readonly logger: ReturnType<typeof createLogger>;
  readonly entries: ILogEntry[];
} {
  const entries: ILogEntry[] = [];
  return {
    logger: createLogger({
      service: { name: "service-test", version: "0.0.0" },
      level: "debug",
      sink: (entry) => entries.push(entry),
    }),
    entries,
  };
}

describe("Standard Webhooks", () => {
  it("creates secrets in the whsec_ format", () => {
    const secret = createWebhookSecret();
    expect(secret).toMatch(/^whsec_[A-Za-z0-9+/]+=*$/u);
    expect(Buffer.from(secret.slice(6), "base64")).toHaveLength(32);
  });

  it("signs a delivery so that the receiver verifies it", () => {
    const secret = createWebhookSecret();
    const timestamp = Math.floor(Date.now() / 1000);
    const body = JSON.stringify({ type: "platform.user.created" });
    const signature = signWebhook({ secret, id: "01900000-000c-7310-8000-000000000000", timestamp, body });
    expect(signature).toMatch(/^v1,/u);
    const headers = {
      "webhook-id": "01900000-000c-7310-8000-000000000000",
      "webhook-timestamp": String(timestamp),
      "webhook-signature": signature,
    };
    expect(verifyWebhookSignature({ secret, headers, body })).toBe(true);
    expect(verifyWebhookSignature({ secret: createWebhookSecret(), headers, body })).toBe(false);
    expect(verifyWebhookSignature({ secret, headers, body: `${body} ` })).toBe(false);
  });

  it("refuses a timestamp outside the tolerance", () => {
    const secret = createWebhookSecret();
    const timestamp = Math.floor(Date.now() / 1000) - 600;
    const signature = signWebhook({
      secret,
      id: "01900000-000c-7310-8000-000000000000",
      timestamp,
      body: "{}",
    });
    const headers = {
      "webhook-id": "01900000-000c-7310-8000-000000000000",
      "webhook-timestamp": String(timestamp),
      "webhook-signature": signature,
    };
    expect(verifyWebhookSignature({ secret, headers, body: "{}" })).toBe(false);
    expect(verifyWebhookSignature({ secret, headers, body: "{}", toleranceSeconds: 900 })).toBe(true);
  });
});

describe("isForbiddenAddress", () => {
  it("forbids private, loopback and link-local addresses unless allowed", () => {
    expect(isForbiddenAddress({ address: "10.0.0.1", allowed: [] })).toBe(true);
    expect(isForbiddenAddress({ address: "169.254.169.254", allowed: [] })).toBe(true);
    expect(isForbiddenAddress({ address: "::1", allowed: [] })).toBe(true);
    expect(isForbiddenAddress({ address: "::ffff:127.0.0.1", allowed: [] })).toBe(true);
    expect(isForbiddenAddress({ address: "127.0.0.1", allowed: ["127.0.0.1"] })).toBe(false);
    expect(isForbiddenAddress({ address: "93.184.215.14", allowed: [] })).toBe(false);
  });
});

/**
 * Starts MSW for a webhook endpoint. `postWebhook` imports `request` from
 * `node:http` by name, so the named exports must follow MSW's patch.
 */
function listen(endpoint: SetupServer): void {
  endpoint.listen({ onUnhandledFrame: "error" });
  syncBuiltinESMExports();
}

/** Stops MSW and gives the named exports of `node:http` back their originals. */
function close(endpoint: SetupServer): void {
  endpoint.close();
  syncBuiltinESMExports();
}

describe("postWebhook", () => {
  it("posts the delivery and returns the status", async () => {
    const received: { headers: Headers; body: string }[] = [];
    const endpoint = setupServer(
      http.post("http://127.0.0.1:8400/hook", async ({ request }) => {
        received.push({ headers: request.headers, body: await request.text() });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    listen(endpoint);
    try {
      const status = await postWebhook({
        url: "http://127.0.0.1:8400/hook",
        headers: { "content-type": "application/json", "webhook-id": "01900000-000c-7310-8000-000000000000" },
        body: '{"a":1}',
        timeoutMs: 2000,
      });
      expect(status).toEqual({ isOk: true, value: 204 });
      expect(received[0]?.body).toBe('{"a":1}');
      expect(received[0]?.headers.get("webhook-id")).toBe("01900000-000c-7310-8000-000000000000");
    } finally {
      close(endpoint);
    }
  });

  it("opens a new connection for every delivery", async () => {
    // A real server, not MSW: the test counts the TCP connections, which MSW does not open.
    const server = createServer((_request, response) => response.writeHead(204).end());
    let connections = 0;
    server.on("connection", () => {
      connections += 1;
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const { port } = server.address() as AddressInfo;
    try {
      const post = () =>
        postWebhook({ url: `http://127.0.0.1:${port}/hook`, headers: {}, body: "{}", timeoutMs: 2000 });
      await post();
      // Let the first socket go back to a keep-alive pool, where a pooled sender would reuse it.
      await new Promise((resolve) => setTimeout(resolve, 50));
      await post();
      expect(connections).toBe(2);
    } finally {
      server.close();
    }
  });

  it("posts to a private address the operator configured", async () => {
    const endpoint = setupServer(
      http.post("http://127.0.0.1:8401/hook", () => new HttpResponse(null, { status: 202 })),
    );
    listen(endpoint);
    try {
      const status = await postWebhook({
        url: "http://127.0.0.1:8401/hook",
        headers: {},
        body: "{}",
        timeoutMs: 2000,
      });
      expect(status).toEqual({ isOk: true, value: 202 });
    } finally {
      close(endpoint);
    }
  });
});

describe("exponentialBackoff", () => {
  it("doubles the base delay with every further attempt", () => {
    expect(exponentialBackoff({ baseMs: 100, attempts: 0 })).toBe(100);
    expect(exponentialBackoff({ baseMs: 100, attempts: 1 })).toBe(100);
    expect(exponentialBackoff({ baseMs: 100, attempts: 4 })).toBe(800);
  });
});

describe("startPollingWorker", () => {
  it("runs rounds while there is more, waits when idle and stops", async () => {
    const { logger, entries } = recordingLogger();
    const outcomes: ("more" | "idle" | "fail")[] = ["more", "fail", "idle"];
    let rounds = 0;
    let idle = 0;
    const worker = startPollingWorker({
      runRound: async () => {
        rounds += 1;
        const outcome = outcomes.shift() ?? "idle";
        if (outcome === "fail") throw new Error("broken");
        return outcome;
      },
      whenIdle: async () => {
        idle += 1;
      },
      intervalMs: 5,
      logger,
      name: "rounds",
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    await worker.stop();
    expect(rounds).toBeGreaterThanOrEqual(3);
    expect(idle).toBeGreaterThanOrEqual(2);
    const failed = entries.find((entry) => entry.msg === "background round failed");
    expect(failed).toMatchObject({ level: "warn", worker: "rounds", error: { name: "Error" } });
    expect(JSON.stringify(failed)).not.toContain("broken");
    const after = rounds;
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(rounds).toBe(after);
  });

  it("runs every round and every idle step in a span of its own, the root of a new trace", async () => {
    const exporter = new InMemorySpanExporter();
    const provider = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter })] });
    const traceIds: string[] = [];
    const worker = startPollingWorker({
      runRound: async (trace) => {
        traceIds.push(trace.traceId);
        return traceIds.length === 1 ? "more" : "idle";
      },
      whenIdle: async () => {},
      intervalMs: 1000,
      logger: recordingLogger().logger,
      name: "purge",
      telemetry: { tracer: provider.getTracer("test") },
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    await worker.stop();
    await provider.forceFlush();
    const spans = exporter.getFinishedSpans();
    expect(spans.map((span) => span.name)).toEqual(["purge round", "purge round", "purge idle"]);
    expect(spans.slice(0, 2).map((span) => span.spanContext().traceId)).toEqual(traceIds);
    expect(new Set(spans.map((span) => span.spanContext().traceId)).size).toBe(3);
    expect(spans.every((span) => span.parentSpanContext === undefined)).toBe(true);
  });
});

describe("dispatchOutboxMessage", () => {
  it("marks a processed message", async () => {
    const { logger } = recordingLogger();
    const marked: string[] = [];
    await dispatchOutboxMessage(
      {
        process: async () => ok(undefined),
        markProcessed: async (message) => {
          marked.push(`processed:${message.id}`);
        },
        markFailed: async (failure) => {
          marked.push(`failed:${failure.message.id}`);
        },
        logger,
      },
      { id: "01900000-000d-7310-8000-000000000000", attempts: 1 },
    );
    expect(marked).toEqual(["processed:01900000-000d-7310-8000-000000000000"]);
  });

  it("records a failure and never throws", async () => {
    const { logger, entries } = recordingLogger();
    const failures: string[] = [];
    await dispatchOutboxMessage(
      {
        process: async () => {
          throw new Error("consumer down");
        },
        markProcessed: async () => {},
        markFailed: async (failure) => {
          failures.push(failure.error);
          throw new Error("database down");
        },
        logger,
        maxAttempts: 3,
      },
      { id: "01900000-000d-7320-8000-000000000000", attempts: 3 },
    );
    expect(failures).toEqual(["Error"]);
    expect(entries.map((entry) => [entry.level, entry.msg])).toEqual([
      ["error", "outbox message failed"],
      ["warn", "outbox failure not recorded"],
    ]);
    expect(JSON.stringify(entries)).not.toMatch(/consumer down|database down/u);
  });
});

describe("platformEventTarget", () => {
  it("delivers the event of a demo only when the domain of the demos is configured", async () => {
    const sentTo: string[] = [];
    const tenantId = "01900000-0001-7413-8100-000000000000";
    const input = {
      platformUrl: "https://dev.example.com",
      credentials: {
        forTenant: () => ({
          credential: async () => ok({ token: "a.b.c", issuer: "https://acme.demo.example.com/", tenantId }),
        }),
      },
      fetch: async (request: Request) => {
        sentTo.push(new URL(request.url).origin);
        return HttpResponse.json({ data: { type: "events", id: "evt" } }, { status: 201 });
      },
    };
    const message = {
      event: {
        id: "01900000-0003-7413-8100-000000000000",
        type: "notes.notebook.created",
        tenantId,
        occurredAt: "2026-01-31T00:00:00.000Z",
        actor: { type: "system" as const },
        data: {},
      },
      messageId: "01900000-0004-7413-8100-000000000000",
      attempts: 1,
      trace: { traceId: "0af7651916cd43dd8448eb211c80319c", spanId: "b7ad6b7169203331", flags: "01" },
    };

    const refused = await platformEventTarget(input)(message);
    const delivered = await platformEventTarget({ ...input, demoPlatformUrl: "https://demo.example.com" })(
      message,
    );

    expect(refused.isOk).toBe(false);
    expect(delivered.isOk).toBe(true);
    expect(sentTo).toEqual(["https://acme.demo.example.com"]);
  });
});

describe("the outbox table", () => {
  it("creates the documented table for a plain schema-qualified name", () => {
    const sql = outboxTableSql({ table: "mcp_gateway.outbox_message" });
    const ddl = sql.isOk ? sql.value : "";
    expect(ddl).toContain("create table mcp_gateway.outbox_message (");
    expect(ddl).toContain("primary key (tenant_id, id)");
    expect(ddl).toContain("create index outbox_message_pending on mcp_gateway.outbox_message");
  });

  it("refuses a table name that is not plain and an outbox without event targets", () => {
    expect(outboxTableSql({ table: "x; drop table y" })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: expect.stringMatching(/not a plain/u) },
    });
    expect(defineOutbox({ table: "a.b", eventTargets: [] })).toMatchObject({
      isOk: false,
      error: { detail: expect.stringMatching(/event target/u) },
    });
    expect(defineOutbox({ table: "a.b", eventTargets: ["p", "p"] })).toMatchObject({
      isOk: false,
      error: { detail: expect.stringMatching(/distinct/u) },
    });
  });
});
