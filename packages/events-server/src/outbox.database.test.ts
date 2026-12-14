import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { createLogger, type FundusEvent, type LogEntry } from "@funduslabs/core";
import { createProductCredentials } from "@funduslabs/platform-sdk";
import { type PostgresEndpoint, type StartedContainer, startPostgres } from "@funduslabs/testing";
import postgres, { type Sql } from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createOutboxDispatcher,
  createWebhookSecret,
  defineOutbox,
  type EventDelivery,
  type EventTarget,
  type OutboxDispatcherInput,
  type OutboxExecute,
  type OutboxTransaction,
  outboxTableSql,
  platformEventTarget,
  platformRelationshipTarget,
  verifyWebhookSignature,
  webhookEventTarget,
  type WrittenZedToken,
} from "./index.ts";

/** The product's outbox table under test. */
const TABLE = "product.outbox_message";

/** Tenants of the tests. */
const TENANT_A = "ten_A1";
const TENANT_B = "ten_B1";

/** A user actor. */
const ACTOR = { type: "user" as const, id: "usr_1" };

let postgresContainer: StartedContainer<PostgresEndpoint>;
let sql: Sql;

beforeAll(async () => {
  postgresContainer = await startPostgres({ database: "product" });
  sql = postgres(postgresContainer.endpoint.url, { onnotice: () => {} });
  await sql.unsafe(`create schema product; ${outboxTableSql({ table: TABLE })}`);
}, 120_000);

afterAll(async () => {
  await sql?.end();
  await postgresContainer?.container.stop();
});

beforeEach(async () => {
  await sql.unsafe(`truncate ${TABLE}`);
});

/** Runs outbox statements on a connection or an open transaction of `postgres`. */
function executorOf(connection: Sql | postgres.TransactionSql): OutboxExecute {
  return async <TRow>(statement: { text: string; values: readonly (string | number)[] }) =>
    (await connection.unsafe(statement.text, [...statement.values])) as unknown as readonly TRow[];
}

/** Runs work in a tenant transaction, as a product's service does. */
function inTenantTransaction<TResult>(
  tenantId: string,
  work: (transaction: OutboxTransaction) => Promise<TResult>,
): Promise<TResult> {
  return sql.begin((transaction) => work({ tenantId, execute: executorOf(transaction) })) as Promise<TResult>;
}

/** The stored messages, oldest first. */
async function storedMessages(): Promise<
  { tenantId: string; status: string; attempts: number; payload: { kind: string; target?: string } }[]
> {
  return sql.unsafe(
    `select tenant_id as "tenantId", status, attempts, payload from ${TABLE} order by created_at, id`,
  );
}

/** A logger that keeps its entries. */
function recordingLogger(): { logger: ReturnType<typeof createLogger>; entries: LogEntry[] } {
  const entries: LogEntry[] = [];
  return { logger: createLogger({ level: "debug", sink: (entry) => entries.push(entry) }), entries };
}

/** An event target that records what it delivers. */
function recordingTarget(): { target: EventTarget; delivered: EventDelivery[] } {
  const delivered: EventDelivery[] = [];
  return {
    target: async (delivery) => {
      delivered.push(delivery);
    },
    delivered,
  };
}

/** A dispatcher of the table on the superuser connection, without waits between retries. */
function dispatcherOf<TUpdate, TFilter>(
  input: Omit<OutboxDispatcherInput<TUpdate, TFilter>, "execute" | "logger" | "retryMs"> &
    Partial<Pick<OutboxDispatcherInput<TUpdate, TFilter>, "logger" | "retryMs">>,
): ReturnType<typeof createOutboxDispatcher> {
  return createOutboxDispatcher({
    execute: executorOf(sql),
    logger: recordingLogger().logger,
    retryMs: 0,
    ...input,
  });
}

describe("defineOutbox", () => {
  it("queues the event of a state change once per target, in the caller's transaction", async () => {
    const outbox = defineOutbox({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform", "siem"],
      audienceOf: () => [{ kind: "tenant" }],
    });

    const event = await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, {
        type: "product.server_created",
        actor: ACTOR,
        data: { serverId: "srv_1" },
      }),
    );
    await expect(
      inTenantTransaction(TENANT_A, async (transaction) => {
        await outbox.emitEvent(transaction, { type: "product.server_deleted", actor: ACTOR, data: {} });
        throw new Error("rolled back");
      }),
    ).rejects.toThrow("rolled back");

    expect(event).toMatchObject({
      source: "fundus-product",
      tenantId: TENANT_A,
      type: "product.server_created",
      audience: [{ kind: "tenant" }],
    });
    const messages = await storedMessages();
    expect(messages.map((message) => message.payload.target)).toEqual(["platform", "siem"]);
    expect(messages.every((message) => message.tenantId === TENANT_A && message.status === "pending")).toBe(
      true,
    );
  });

  it("refuses an event of another tenant and queues no empty relationship write", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const foreign: FundusEvent = {
      id: "evt_1",
      type: "product.server_created",
      source: "fundus-product",
      tenantId: TENANT_B,
      actor: ACTOR,
      occurredAt: new Date().toISOString(),
      data: {},
    };

    await expect(
      inTenantTransaction(TENANT_A, (transaction) => outbox.enqueueEvent(transaction, foreign)),
    ).rejects.toThrow(/another tenant/u);
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipWrite(transaction, { updates: [] }),
    );

    expect(await storedMessages()).toEqual([]);
  });
});

describe("createOutboxDispatcher", () => {
  it("delivers in queue order and retries a failing target on its own until it is dead", async () => {
    const outbox = defineOutbox({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform", "siem"],
    });
    const platform = recordingTarget();
    const { logger, entries } = recordingLogger();
    const dispatcher = dispatcherOf({
      outbox,
      targets: {
        events: {
          platform: platform.target,
          siem: async () => {
            throw new Error("The endpoint answered 500.");
          },
        },
      },
      logger,
      maxAttempts: 2,
    });
    for (const serverId of ["srv_1", "srv_2"]) {
      await inTenantTransaction(TENANT_A, (transaction) =>
        outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: { serverId } }),
      );
    }

    expect(await dispatcher.dispatchBatch()).toBe(4);
    expect(await dispatcher.dispatchBatch()).toBe(2);
    expect(await dispatcher.dispatchBatch()).toBe(0);

    expect(platform.delivered.map((delivery) => delivery.event.data)).toEqual([
      { serverId: "srv_1" },
      { serverId: "srv_2" },
    ]);
    const messages = await storedMessages();
    expect(messages.map(({ payload, status, attempts }) => [payload.target, status, attempts])).toEqual([
      ["platform", "processed", 1],
      ["siem", "dead", 2],
      ["platform", "processed", 1],
      ["siem", "dead", 2],
    ]);
    expect(entries.some((entry) => entry.msg === "outbox message failed")).toBe(true);
  });

  it("works off every message once with several replicas", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const platform = recordingTarget();
    const replicas = [1, 2, 3].map(() =>
      dispatcherOf({ outbox, targets: { events: { platform: platform.target } }, batchSize: 4 }),
    );
    for (let index = 0; index < 30; index += 1) {
      await inTenantTransaction(index % 2 === 0 ? TENANT_A : TENANT_B, (transaction) =>
        outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: { index } }),
      );
    }

    await Promise.all(
      replicas.map(async (replica) => {
        while ((await replica.dispatchBatch()) > 0);
      }),
    );

    expect(new Set(platform.delivered.map((delivery) => delivery.event.id)).size).toBe(30);
    expect(platform.delivered).toHaveLength(30);
    const messages = await storedMessages();
    expect(messages.every((message) => message.status === "processed" && message.attempts === 1)).toBe(true);
  });

  it("leaves a claimed message to its replica until the lease ends and ignores its late outcome", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const claimed = deferred();
    const released = deferred();
    const stuck = dispatcherOf({
      outbox,
      leaseMs: 300,
      targets: {
        events: {
          platform: async () => {
            claimed.resolve();
            await released.promise;
            throw new Error("The late attempt failed.");
          },
        },
      },
    });
    const other = recordingTarget();
    const replica = dispatcherOf({ outbox, leaseMs: 300, targets: { events: { platform: other.target } } });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    const stuckBatch = stuck.dispatchBatch();
    await claimed.promise;
    expect(await replica.dispatchBatch()).toBe(0);
    await sleep(400);
    expect(await replica.dispatchBatch()).toBe(1);
    released.resolve();
    await stuckBatch;

    expect(other.delivered).toHaveLength(1);
    expect((await storedMessages())[0]).toMatchObject({ status: "processed", attempts: 2 });
  });

  it("ignores the late success of an expired claim while a newer claim still holds the message", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const holders = [
      { claimed: deferred(), released: deferred() },
      { claimed: deferred(), released: deferred() },
    ];
    const blockingTarget =
      (holder: (typeof holders)[number]): EventTarget =>
      async () => {
        holder.claimed.resolve();
        await holder.released.promise;
      };
    const [first, second] = holders as [(typeof holders)[number], (typeof holders)[number]];
    const expired = dispatcherOf({
      outbox,
      leaseMs: 300,
      targets: { events: { platform: blockingTarget(first) } },
    });
    const newer = dispatcherOf({
      outbox,
      leaseMs: 5000,
      targets: { events: { platform: blockingTarget(second) } },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    const expiredBatch = expired.dispatchBatch();
    await first.claimed.promise;
    await sleep(400);
    const newerBatch = newer.dispatchBatch();
    await second.claimed.promise;
    first.released.resolve();
    await expiredBatch;

    expect((await storedMessages())[0]).toMatchObject({ status: "pending", attempts: 2 });
    second.released.resolve();
    await newerBatch;
    expect((await storedMessages())[0]).toMatchObject({ status: "processed", attempts: 2 });
  });

  it("serialises the transactions that queue relationship changes of one tenant", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform"],
    });
    const committing = deferred();
    const firstQueued = deferred();
    const first = inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["first"] });
      firstQueued.resolve();
      await committing.promise;
    });
    await firstQueued.promise;
    let secondDone = false;
    const second = inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: "second" }),
    ).then(() => {
      secondDone = true;
    });
    const otherTenant = inTenantTransaction(TENANT_B, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: "other" }),
    );

    await otherTenant;
    await sleep(200);
    expect(secondDone).toBe(false);
    committing.resolve();
    await Promise.all([first, second]);

    const rows = await sql.unsafe<{ payload: { updates?: string[]; filter?: string } }[]>(
      `select payload from ${TABLE} where tenant_id = $1 order by position`,
      [TENANT_A],
    );
    expect(rows.map(({ payload }) => payload.updates?.[0] ?? payload.filter)).toEqual(["first", "second"]);
  });

  it("tells whether the caller's own relationship changes were applied, also by another replica", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform"],
    });
    const failing = dispatcherOf<string, string>({
      outbox,
      maxAttempts: 1,
      targets: relationshipTargets(true),
    });
    const working = dispatcherOf<string, string>({ outbox, targets: relationshipTargets(false) });
    const revoke = await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: "revoke" }),
    );
    await failing.dispatchBatch();

    expect(await working.applyQueuedRelationships({ tenantId: TENANT_A, messageIds: [revoke] })).toEqual({
      applied: false,
    });
    const grant = await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] }),
    );
    expect(await working.applyQueuedRelationships({ tenantId: TENANT_A, messageIds: [grant ?? ""] })).toEqual(
      {
        applied: true,
      },
    );
  });

  it("applies a tenant's relationship changes in queue order, a failed grant before a later revoke", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform"],
    });
    const calls: string[] = [];
    let failGrant = true;
    const dispatcher = dispatcherOf<string, string>({
      outbox,
      retryMs: 300,
      targets: {
        events: { platform: recordingTarget().target },
        relationships: {
          write: async ({ updates }) => {
            calls.push(`write ${updates.join()}${failGrant ? " failed" : ""}`);
            if (failGrant) throw new Error("SpiceDB is unavailable.");
          },
          delete: async ({ filter }) => {
            calls.push(`delete ${filter}`);
          },
        },
      },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] }),
    );
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: "revoke" }),
    );

    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ applied: false });
    expect(await dispatcher.dispatchBatch()).toBe(0);
    failGrant = false;
    await sleep(350);
    while ((await dispatcher.dispatchBatch()) > 0);

    expect(calls).toEqual(["write grant failed", "write grant", "delete revoke"]);
    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ applied: true });
  });

  it("delivers an event message without target, written before targets, to the only target", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const platform = recordingTarget();
    const event = {
      id: "evt_legacy",
      type: "product.server_created",
      source: "fundus-product",
      tenantId: TENANT_A,
      actor: ACTOR,
      occurredAt: new Date().toISOString(),
      data: {},
    };
    await sql.unsafe(`insert into ${TABLE} (tenant_id, id, payload) values ($1, $2, $3::text::jsonb)`, [
      TENANT_A,
      "evt_legacy",
      JSON.stringify({ kind: "event", event }),
    ]);

    await dispatcherOf({ outbox, targets: { events: { platform: platform.target } } }).dispatchBatch();

    expect(platform.delivered.map((delivery) => delivery.event)).toEqual([event]);
  });

  it("purges processed messages after the retention and keeps dead ones", async () => {
    const outbox = defineOutbox({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform", "siem"],
    });
    const dispatcher = dispatcherOf({
      outbox,
      retentionMs: 0,
      maxAttempts: 1,
      targets: {
        events: {
          platform: recordingTarget().target,
          siem: async () => {
            throw new Error("unreachable");
          },
        },
      },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );
    await dispatcher.dispatchBatch();
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_updated", actor: ACTOR, data: {} }),
    );

    expect(await dispatcher.purgeProcessed()).toBe(1);

    expect((await storedMessages()).map(({ status }) => status)).toEqual(["dead", "pending", "pending"]);
  });

  it("refuses an outbox whose event target has no target", () => {
    const outbox = defineOutbox({
      table: TABLE,
      source: "fundus-product",
      eventTargets: ["platform", "siem"],
    });
    expect(() =>
      dispatcherOf({ outbox, targets: { events: { platform: recordingTarget().target } } }),
    ).toThrow("No event target for siem.");
  });

  it("runs as a background loop until stopped", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const platform = recordingTarget();
    const worker = dispatcherOf({
      outbox,
      pollMs: 10,
      targets: { events: { platform: platform.target } },
    }).start();
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    for (let tries = 0; platform.delivered.length === 0 && tries < 200; tries += 1) await sleep(10);
    await worker.stop();

    expect(platform.delivered).toHaveLength(1);
  });
});

describe("delivery to the platform and to subscribers", () => {
  /** A request the stub platform received. */
  interface StubRequest {
    readonly method: string;
    readonly path: string;
    readonly headers: IncomingMessage["headers"];
    readonly body: string;
  }

  let server: Server;
  let url: string;
  let requests: StubRequest[];
  let answer: (request: StubRequest) => { status: number; body?: unknown; headers?: Record<string, string> };

  beforeEach(async () => {
    requests = [];
    answer = () => ({ status: 404 });
    server = createServer((incoming: IncomingMessage, outgoing: ServerResponse) => {
      const chunks: Buffer[] = [];
      incoming.on("data", (chunk: Buffer) => chunks.push(chunk));
      incoming.on("end", () => {
        const request = {
          method: incoming.method ?? "GET",
          path: new URL(incoming.url ?? "/", "http://stub").pathname,
          headers: incoming.headers,
          body: Buffer.concat(chunks).toString("utf8"),
        };
        requests.push(request);
        const answered =
          request.path === "/api/platform/v1/auth/oauth/token" ? tokenAnswer(request) : answer(request);
        outgoing.writeHead(answered.status, { "content-type": "application/json", ...answered.headers });
        outgoing.end(answered.body === undefined ? undefined : JSON.stringify(answered.body));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    return () => new Promise<void>((resolve) => server.close(() => resolve()));
  });

  /** The token endpoint: a credential for the tenant named in `resource`. */
  function tokenAnswer(request: StubRequest): {
    status: number;
    body?: unknown;
    headers?: Record<string, string>;
  } {
    const tenantId = new URLSearchParams(request.body).get("resource")?.replace("urn:fundus:tenant:", "");
    const claims = { iss: `${url}/`, tenantId, sub: "product:product" };
    const token = `${base64UrlJson({ alg: "none" })}.${base64UrlJson(claims)}.`;
    return { status: 200, body: { access_token: token, token_type: "Bearer", expires_in: 300 } };
  }

  /** The tenant of the bearer token of a request. */
  function tenantOf(request: StubRequest): unknown {
    const token = request.headers.authorization?.replace("Bearer ", "") ?? "";
    return (
      JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as {
        tenantId: unknown;
      }
    ).tenantId;
  }

  /** The platform targets with the product credential of the stub. */
  function platformInput(): {
    platformUrl: string;
    credentials: ReturnType<typeof createProductCredentials>;
  } {
    return {
      platformUrl: url,
      credentials: createProductCredentials({
        platformUrl: url,
        productSlug: "product",
        clientSecret: "secret",
      }),
    };
  }

  it("publishes events to the platform with the credential of their tenant, idempotently", async () => {
    const accepted = new Map<string, string>();
    answer = (request) => {
      const document = JSON.parse(request.body) as { data: { id: string } };
      const earlier = accepted.get(document.data.id);
      if (earlier !== undefined && earlier !== request.body)
        return { status: 409, body: { errors: [{ code: "conflict" }] } };
      accepted.set(document.data.id, request.body);
      return {
        status: earlier === undefined ? 201 : 200,
        body: { data: { type: "events", id: document.data.id } },
      };
    };
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const dispatcher = dispatcherOf({
      outbox,
      targets: { events: { platform: platformEventTarget(platformInput()) } },
    });
    const events = [
      await inTenantTransaction(TENANT_A, (transaction) =>
        outbox.emitEvent(transaction, {
          type: "product.server_created",
          actor: ACTOR,
          data: { serverId: "srv_1" },
        }),
      ),
      await inTenantTransaction(TENANT_B, (transaction) =>
        outbox.emitEvent(transaction, {
          type: "product.server_created",
          actor: ACTOR,
          data: { serverId: "srv_2" },
        }),
      ),
    ];

    expect(await dispatcher.dispatchBatch()).toBe(2);
    await sql.unsafe(`update ${TABLE} set status = 'pending'`);
    expect(await dispatcher.dispatchBatch()).toBe(2);

    const posts = requests.filter((request) => request.path === "/api/platform/v1/events");
    expect(posts.map(tenantOf)).toEqual([TENANT_A, TENANT_B, TENANT_A, TENANT_B]);
    expect(posts.map((post) => (JSON.parse(post.body) as { data: { id: string } }).data.id)).toEqual([
      events[0]?.id,
      events[1]?.id,
      events[0]?.id,
      events[1]?.id,
    ]);
    expect((await storedMessages()).every((message) => message.status === "processed")).toBe(true);
  });

  it("fails a delivery the platform answers with 409 until it is dead", async () => {
    answer = () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "conflict", detail: "Other content." }] },
    });
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const dispatcher = dispatcherOf({
      outbox,
      maxAttempts: 1,
      targets: { events: { platform: platformEventTarget(platformInput()) } },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    await dispatcher.dispatchBatch();

    expect((await storedMessages())[0]).toMatchObject({ status: "dead", attempts: 1 });
  });

  it("applies a tenant's queued relationships at once and hands back the ZedToken", async () => {
    answer = (request) =>
      request.method === "POST"
        ? {
            status: 201,
            headers: { "fundus-zedtoken": "zed_write", "content-type": "application/vnd.api+json" },
            body: { data: { type: "relationship-updates", id: "rlu_1" } },
          }
        : { status: 204, headers: { "fundus-zedtoken": "zed_delete" } };
    const written: WrittenZedToken[] = [];
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const dispatcher = dispatcherOf({
      outbox,
      targets: {
        events: { platform: recordingTarget().target },
        relationships: platformRelationshipTarget({
          ...platformInput(),
          onZedToken: async (token) => {
            written.push(token);
          },
        }),
      },
    });
    const update = {
      operation: "touch" as const,
      relationship: { resource: "product/server:srv_1", relation: "owner", subject: "user:usr_1" },
    };
    for (const tenantId of [TENANT_A, TENANT_B]) {
      await inTenantTransaction(tenantId, async (transaction) => {
        await outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} });
        await outbox.enqueueRelationshipWrite(transaction, { updates: [update], resource: "srv_1" });
        await outbox.enqueueRelationshipDelete(transaction, {
          filter: { resourceType: "product/server", resourceId: "srv_0" },
        });
      });
    }

    await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A });

    const calls = requests.filter((request) =>
      request.path.startsWith("/api/platform/v1/authz/relationship"),
    );
    expect(calls.map((call) => [call.method, tenantOf(call)])).toEqual([
      ["POST", TENANT_A],
      ["DELETE", TENANT_A],
    ]);
    expect(JSON.parse(calls[0]?.body ?? "{}")).toEqual({
      data: { type: "relationship-updates", attributes: { updates: [update] } },
    });
    expect(calls[0]?.headers["idempotency-key"]).toMatch(/^obx_/u);
    expect(written).toEqual([
      {
        tenantId: TENANT_A,
        messageId: calls[0]?.headers["idempotency-key"],
        resource: "srv_1",
        zedToken: "zed_write",
      },
      { tenantId: TENANT_A, messageId: expect.stringMatching(/^obx_/u), zedToken: "zed_delete" },
    ]);
    const statuses = (await storedMessages()).map(({ tenantId, payload, status }) => [
      tenantId,
      payload.kind,
      status,
    ]);
    expect(statuses).toEqual([
      [TENANT_A, "event", "pending"],
      [TENANT_A, "relationshipWrite", "processed"],
      [TENANT_A, "relationshipDelete", "processed"],
      [TENANT_B, "event", "pending"],
      [TENANT_B, "relationshipWrite", "pending"],
      [TENANT_B, "relationshipDelete", "pending"],
    ]);
  });

  it("sends nothing with a credential of another tenant than the message", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["platform"] });
    const genuine = platformInput();
    const credentials = { forTenant: () => genuine.credentials.forTenant(TENANT_B) };
    const dispatcher = dispatcherOf({
      outbox,
      maxAttempts: 1,
      targets: {
        events: { platform: recordingTarget().target },
        relationships: platformRelationshipTarget({ platformUrl: url, credentials }),
      },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: { resourceType: "product/server" } }),
    );

    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ applied: false });

    expect(requests.filter((request) => request.path !== "/api/platform/v1/auth/oauth/token")).toEqual([]);
    expect((await storedMessages())[0]).toMatchObject({ status: "dead" });
  });

  it("delivers events to subscribers as signed Standard Webhooks", async () => {
    answer = () => ({ status: 204 });
    const secret = createWebhookSecret();
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["siem"] });
    const dispatcher = dispatcherOf({
      outbox,
      targets: {
        events: {
          siem: webhookEventTarget({ url: `${url}/hooks`, secret, allowedPrivateAddresses: ["127.0.0.1"] }),
        },
      },
    });
    const event = await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    await dispatcher.dispatchBatch();

    const [delivery] = requests.filter((request) => request.path === "/hooks");
    expect(delivery?.headers["webhook-id"]).toBe(event.id);
    expect(JSON.parse(delivery?.body ?? "{}")).toEqual(event);
    const headers = Object.fromEntries(
      Object.entries(delivery?.headers ?? {}).map(([name, value]) => [name, String(value)]),
    );
    expect(verifyWebhookSignature({ secret, headers, body: delivery?.body ?? "" })).toBe(true);
    expect((await storedMessages())[0]).toMatchObject({ status: "processed" });
  });

  it("refuses a subscriber on a private address unless allowed", async () => {
    const outbox = defineOutbox({ table: TABLE, source: "fundus-product", eventTargets: ["siem"] });
    const dispatcher = dispatcherOf({
      outbox,
      maxAttempts: 1,
      targets: {
        events: { siem: webhookEventTarget({ url: `${url}/hooks`, secret: createWebhookSecret() }) },
      },
    });
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
    );

    await dispatcher.dispatchBatch();

    expect(requests).toEqual([]);
    expect((await storedMessages())[0]).toMatchObject({ status: "dead" });
  });
});

/** String relationship targets that all fail or all succeed, with an event target. */
function relationshipTargets(fail: boolean): OutboxDispatcherInput<string, string>["targets"] {
  const apply = async (): Promise<void> => {
    if (fail) throw new Error("refused");
  };
  return { events: { platform: async () => {} }, relationships: { write: apply, delete: apply } };
}

/** A promise with its `resolve`. */
function deferred(): { readonly promise: Promise<void>; readonly resolve: () => void } {
  const resolvers: (() => void)[] = [];
  const promise = new Promise<void>((done) => resolvers.push(done));
  return { promise, resolve: () => resolvers.forEach((done) => done()) };
}

/** A value as base64url-encoded JSON. */
function base64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}
