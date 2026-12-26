import { syncBuiltinESMExports } from "node:module";
import { setTimeout as sleep } from "node:timers/promises";
import {
  createLogger,
  type IEventEnvelope,
  type IResult,
  type ILogEntry,
  ok,
} from "@fundusstack/platform-sdk/core";
import {
  createServiceCredentials,
  type IRelationshipDeletion,
  type IRelationshipUpdate,
} from "@fundusstack/platform-sdk";
import {
  type IPostgresEndpoint,
  type IStartedContainer,
  startPostgres,
} from "@fundusstack/testing-sdk/environment";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import postgres, { type Sql } from "postgres";
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from "@opentelemetry/sdk-trace";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createOutboxDispatcher as createOutboxDispatcherResult,
  defineOutbox as defineOutboxResult,
  type IEventDelivery,
  type IEventTarget,
  type ICreateOutboxDispatcherArgs,
  type IOutboxExecute,
  type IOutboxTransaction,
  type IRelationshipTarget,
  outboxTableSql as outboxTableSqlResult,
  platformEventTarget,
  platformRelationshipTarget,
  type IWrittenZedToken,
} from "@fundusstack/server-sdk/events";

/** The value of a result; fails the test on an error. */
function valueOf<TValue>(result: IResult<TValue, { readonly detail: string }>): TValue {
  if (!result.isOk) throw new Error(result.error.detail);
  return result.value;
}

/** `defineOutbox` of a valid input. */
const defineOutbox = <TUpdate = IRelationshipUpdate, TFilter = IRelationshipDeletion>(
  ...input: Parameters<typeof defineOutboxResult>
) => valueOf(defineOutboxResult<TUpdate, TFilter>(...input));

/** `createOutboxDispatcher` of a valid input. */
const createOutboxDispatcher = <TUpdate, TFilter>(input: ICreateOutboxDispatcherArgs<TUpdate, TFilter>) =>
  valueOf(createOutboxDispatcherResult(input));

/** `outboxTableSql` of a valid table. */
const outboxTableSql = (...input: Parameters<typeof outboxTableSqlResult>) =>
  valueOf(outboxTableSqlResult(...input));

/** The product's outbox table under test. */
const TABLE = "product.outbox_message";

/** Tenants of the tests. */
const TENANT_A = "01900000-0001-7413-8100-000000000000";
const TENANT_B = "01900000-0001-7423-8100-000000000000";

/** A user actor. */
const ACTOR = { type: "user" as const, id: "01900000-0000-7310-8000-000000000000" };

let postgresContainer: IStartedContainer<IPostgresEndpoint>;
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
function executorOf(connection: Sql | postgres.TransactionSql): IOutboxExecute {
  return async <TRow>(statement: { text: string; values: readonly (string | number)[] }) =>
    (await connection.unsafe(statement.text, [...statement.values])) as unknown as readonly TRow[];
}

/** Runs work in a tenant transaction, as a product's service does, in the span of `traceparent` when given. */
function inTenantTransaction<TResult>(
  tenantId: string,
  work: (transaction: IOutboxTransaction) => Promise<TResult>,
  traceparent?: string,
): Promise<TResult> {
  return sql.begin((transaction) =>
    work({
      tenantId,
      execute: executorOf(transaction),
      ...(traceparent === undefined ? {} : { traceparent }),
    }),
  ) as Promise<TResult>;
}

/** The stored messages, oldest first. */
async function storedMessages(): Promise<
  {
    id: string;
    tenantId: string;
    status: string;
    attempts: number;
    payload: { kind: string; target?: string; event?: { id: string } };
  }[]
> {
  return sql.unsafe(
    `select id, tenant_id as "tenantId", status, attempts, payload from ${TABLE} order by position`,
  );
}

/** A logger that keeps its entries. */
function recordingLogger(): { logger: ReturnType<typeof createLogger>; entries: ILogEntry[] } {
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

/** An event target that records what it delivers. */
function recordingTarget(): { target: IEventTarget; delivered: IEventDelivery[] } {
  const delivered: IEventDelivery[] = [];
  return {
    target: async (delivery) => {
      delivered.push(delivery);
      return ok(undefined);
    },
    delivered,
  };
}

/** A dispatcher of the table on the superuser connection, without waits between retries. */
function dispatcherOf<TUpdate, TFilter>(
  input: Omit<ICreateOutboxDispatcherArgs<TUpdate, TFilter>, "execute" | "logger" | "retryMs"> &
    Partial<Pick<ICreateOutboxDispatcherArgs<TUpdate, TFilter>, "logger" | "retryMs">>,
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
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
    const foreign: IEventEnvelope = {
      id: "01900000-000c-7310-8000-000000000000",
      type: "product.server_created",
      tenantId: TENANT_B,
      actor: ACTOR,
      occurredAt: new Date().toISOString(),
      data: {},
    };

    await expect(
      inTenantTransaction(TENANT_A, (transaction) => outbox.enqueueEvent(transaction, foreign)),
    ).resolves.toMatchObject({
      isOk: false,
      error: { code: "invalid_request", detail: expect.stringMatching(/another tenant/u) },
    });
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
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
    const holders = [
      { claimed: deferred(), released: deferred() },
      { claimed: deferred(), released: deferred() },
    ];
    const blockingTarget =
      (holder: (typeof holders)[number]): IEventTarget =>
      async () => {
        holder.claimed.resolve();
        await holder.released.promise;
        return ok(undefined);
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
      isApplied: false,
    });
    const grant = await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] }),
    );
    expect(await working.applyQueuedRelationships({ tenantId: TENANT_A, messageIds: [grant ?? ""] })).toEqual(
      {
        isApplied: true,
      },
    );
  });

  it("applies a tenant's relationship changes in queue order, a failed grant before a later revoke", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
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
            return ok(undefined);
          },
          delete: async ({ filter }) => {
            calls.push(`delete ${filter}`);
            return ok(undefined);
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

    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ isApplied: false });
    expect(await dispatcher.dispatchBatch()).toBe(0);
    failGrant = false;
    await sleep(350);
    while ((await dispatcher.dispatchBatch()) > 0);

    expect(calls).toEqual(["write grant failed", "write grant", "delete revoke"]);
    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ isApplied: true });
  });

  it("keeps relationship changes without an attempt while their target is not ready, and delivers events", async () => {
    const outbox = defineOutbox<string, string>({ table: TABLE, eventTargets: ["platform"] });
    const platform = recordingTarget();
    const written: string[] = [];
    let isReady = false;
    const dispatcher = dispatcherOf<string, string>({
      outbox,
      maxAttempts: 1,
      isRelationshipTargetReady: () => isReady,
      targets: {
        events: { platform: platform.target },
        relationships: {
          write: async ({ updates }) => {
            if (!isReady) throw new Error("The schema lacks the relation.");
            written.push(...updates);
            return ok(undefined);
          },
          delete: async () => ok(undefined),
        },
      },
    });
    await inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} });
    });

    expect(await dispatcher.dispatchBatch()).toBe(1);
    expect(await dispatcher.dispatchBatch()).toBe(0);
    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ isApplied: false });
    expect(platform.delivered).toHaveLength(1);
    expect(await storedMessages()).toMatchObject([
      { status: "pending", attempts: 0 },
      { status: "processed", attempts: 1 },
    ]);
    isReady = true;
    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ isApplied: true });
    expect(written).toEqual(["grant"]);
  });

  it("lets nobody queue a tenant's relationship changes while a transaction holds the queue", async () => {
    const outbox = defineOutbox<string, string>({ table: TABLE, eventTargets: ["platform"] });
    const locked = deferred();
    const reading = deferred();
    const holder = inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.lockQueuedRelationships(transaction);
      locked.resolve();
      await reading.promise;
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["restored"] });
    });
    await locked.promise;
    const revoke = inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipDelete(transaction, { filter: "revoked" }),
    );
    await sleep(200);
    expect(await storedMessages()).toEqual([]);
    reading.resolve();
    await Promise.all([holder, revoke]);

    expect((await storedMessages()).map(({ payload }) => payload.kind)).toEqual([
      "relationshipWrite",
      "relationshipDelete",
    ]);
  });

  it("leaves reserved relationship changes to the caller and their event until the caller applied them", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      eventTargets: ["platform"],
    });
    const dispatcher = dispatcherOf<string, string>({ outbox, targets: relationshipTargets(false) });
    const grant = await inTenantTransaction(TENANT_A, async (transaction) => {
      const id = await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.emitEvent(transaction, { type: "product.thing.created", actor: ACTOR, data: {} });
      await outbox.reserveQueuedRelationships(transaction);
      return id;
    });

    // The event's consumers must see the reserved grant applied, so the event waits for it.
    expect(await dispatcher.dispatchBatch()).toBe(0);
    expect((await storedMessages()).map((message) => [message.payload.kind, message.status])).toEqual([
      ["relationshipWrite", "pending"],
      ["event", "pending"],
    ]);
    expect(
      await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A, messageIds: [grant ?? ""] }),
    ).toEqual({ isApplied: true });
    expect(await dispatcher.dispatchBatch()).toBe(1);
    expect((await storedMessages()).map((message) => [message.status, message.attempts])).toEqual([
      ["processed", 1],
      ["processed", 1],
    ]);
  });

  it("delivers an event while an older relationship change of its tenant is in backoff", async () => {
    const outbox = defineOutbox<string, string>({ table: TABLE, eventTargets: ["platform"] });
    const delivered: string[] = [];
    const failing = dispatcherOf<string, string>({
      outbox,
      retryMs: 60_000,
      targets: {
        events: {
          platform: async ({ event }) => {
            delivered.push(event.type);
            return ok(undefined);
          },
        },
        relationships: refusingRelationships(),
      },
    });
    await inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.emitEvent(transaction, { type: "product.thing.created", actor: ACTOR, data: {} });
    });

    expect(await failing.dispatchBatch()).toBe(2);
    expect(delivered).toEqual(["product.thing.created"]);
    expect((await storedMessages()).map((message) => [message.payload.kind, message.status])).toEqual([
      ["relationshipWrite", "pending"],
      ["event", "processed"],
    ]);
  });

  it("delivers an event once an older relationship change of its tenant is dead", async () => {
    const outbox = defineOutbox<string, string>({ table: TABLE, eventTargets: ["platform"] });
    const delivered: string[] = [];
    const failing = dispatcherOf<string, string>({
      outbox,
      maxAttempts: 1,
      targets: {
        events: {
          platform: async ({ event }) => {
            delivered.push(event.type);
            return ok(undefined);
          },
        },
        relationships: refusingRelationships(),
      },
    });
    await inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.emitEvent(transaction, { type: "product.thing.created", actor: ACTOR, data: {} });
    });

    expect(await failing.dispatchBatch()).toBe(2);
    expect(delivered).toEqual(["product.thing.created"]);
    expect((await storedMessages()).map((message) => [message.payload.kind, message.status])).toEqual([
      ["relationshipWrite", "dead"],
      ["event", "processed"],
    ]);
  });

  it("holds an event back behind a relationship change of a replica that died only until its lease ends", async () => {
    const outbox = defineOutbox<string, string>({ table: TABLE, eventTargets: ["platform"] });
    const dispatcher = dispatcherOf<string, string>({ outbox, targets: relationshipTargets(false) });
    await inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.emitEvent(transaction, { type: "product.thing.created", actor: ACTOR, data: {} });
    });
    // A replica claimed the change with a lease of 300 ms and died without an outcome.
    await sql.unsafe(
      `update ${TABLE} set attempts = 1, locked_until = now() + interval '300 milliseconds'
       where payload->>'kind' = 'relationshipWrite'`,
    );

    expect(await dispatcher.dispatchBatch()).toBe(0);
    await sleep(350);
    expect(await dispatcher.dispatchBatch()).toBe(2);
    expect((await storedMessages()).map((message) => [message.status, message.attempts])).toEqual([
      ["processed", 2],
      ["processed", 1],
    ]);
  });

  it("waits for an older relationship change that another replica holds behind a slow event, however long the event takes", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      eventTargets: ["platform"],
    });
    const written: string[] = [];
    const relationships = {
      write: async ({ updates }: { readonly updates: readonly string[] }) => {
        written.push(updates.join());
        return ok(undefined);
      },
      delete: async () => ok(undefined),
    };
    const eventStarted = deferred();
    // Longer than any fixed wait of a request: the replica's batch holds the older change until the event is done.
    const busy = dispatcherOf<string, string>({
      outbox,
      targets: {
        events: {
          platform: async () => {
            eventStarted.resolve();
            await sleep(2500);
            return ok(undefined);
          },
        },
        relationships,
      },
    });
    const request = dispatcherOf<string, string>({
      outbox,
      targets: { events: { platform: async () => ok(undefined) }, relationships },
    });
    await inTenantTransaction(TENANT_B, (transaction) =>
      outbox.emitEvent(transaction, { type: "product.thing.created", actor: ACTOR, data: {} }),
    );
    await inTenantTransaction(TENANT_A, (transaction) =>
      outbox.enqueueRelationshipWrite(transaction, { updates: ["older"] }),
    );
    const batch = busy.dispatchBatch();
    await eventStarted.promise;
    const own = await inTenantTransaction(TENANT_A, async (transaction) => {
      const id = await outbox.enqueueRelationshipWrite(transaction, { updates: ["own"] });
      await outbox.reserveQueuedRelationships(transaction);
      return id;
    });

    expect(await request.applyQueuedRelationships({ tenantId: TENANT_A, messageIds: [own ?? ""] })).toEqual({
      isApplied: true,
    });
    expect(written).toEqual(["older", "own"]);
    expect(await batch).toBe(2);
  });

  it("gives reserved relationship changes to the dispatcher once the reservation ends, when the caller is gone", async () => {
    const outbox = defineOutbox<string, string>({
      table: TABLE,
      eventTargets: ["platform"],
      reservationMs: 300,
    });
    const written: string[] = [];
    const dispatcher = dispatcherOf<string, string>({
      outbox,
      targets: {
        events: { platform: recordingTarget().target },
        relationships: {
          write: async ({ updates }) => {
            written.push(...updates);
            return ok(undefined);
          },
          delete: async () => ok(undefined),
        },
      },
    });
    // The reserving request commits and dies before it applies its changes.
    await inTenantTransaction(TENANT_A, async (transaction) => {
      await outbox.enqueueRelationshipWrite(transaction, { updates: ["grant"] });
      await outbox.reserveQueuedRelationships(transaction);
    });

    expect(await dispatcher.dispatchBatch()).toBe(0);
    await sleep(350);
    expect(await dispatcher.dispatchBatch()).toBe(1);
    expect(written).toEqual(["grant"]);
    expect((await storedMessages()).map((message) => [message.status, message.attempts])).toEqual([
      ["processed", 1],
    ]);
  });

  it("delivers an event message without target, written before targets, to the only target", async () => {
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
    const platform = recordingTarget();
    const event = {
      id: "01900000-000c-76c6-8567-616379000000",
      type: "product.server_created",
      tenantId: TENANT_A,
      actor: ACTOR,
      occurredAt: new Date().toISOString(),
      data: {},
    };
    await sql.unsafe(`insert into ${TABLE} (tenant_id, id, payload) values ($1, $2, $3::text::jsonb)`, [
      TENANT_A,
      "01900000-000c-76c6-8567-616379000000",
      JSON.stringify({ kind: "event", event }),
    ]);

    await dispatcherOf({ outbox, targets: { events: { platform: platform.target } } }).dispatchBatch();

    expect(platform.delivered.map((delivery) => delivery.event)).toEqual([event]);
  });

  it("purges processed messages after the retention and keeps dead ones", async () => {
    const outbox = defineOutbox({
      table: TABLE,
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
      eventTargets: ["platform", "siem"],
    });
    expect(() =>
      dispatcherOf({ outbox, targets: { events: { platform: recordingTarget().target } } }),
    ).toThrow("No event target for siem.");
  });

  it("runs as a background loop until stopped", async () => {
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
    readonly headers: Readonly<Record<string, string | undefined>>;
    readonly body: string;
  }

  /** The address of the stub platform, served by MSW. */
  const url = "http://127.0.0.1:8410";
  let requests: StubRequest[];
  let answer: (request: StubRequest) => { status: number; body?: unknown; headers?: Record<string, string> };

  beforeEach(() => {
    requests = [];
    answer = () => ({ status: 404 });
    const stub = setupServer(
      http.all(`${url}/*`, async ({ request: incoming }) => {
        const request = {
          method: incoming.method,
          path: new URL(incoming.url).pathname,
          headers: Object.fromEntries(incoming.headers),
          body: await incoming.text(),
        };
        requests.push(request);
        const answered =
          request.path === "/api/platform/v1/auth/oauth/token" ? tokenAnswer(request) : answer(request);
        return new HttpResponse(answered.body === undefined ? null : JSON.stringify(answered.body), {
          status: answered.status,
          headers: { "content-type": "application/json", ...answered.headers },
        });
      }),
    );
    stub.listen({ onUnhandledFrame: "error" });
    // Webhooks go out through `request` of `node:http`, imported by name: let it follow MSW's patch.
    syncBuiltinESMExports();
    return () => {
      stub.close();
      syncBuiltinESMExports();
    };
  });

  /** The token endpoint: a credential for the tenant named in `resource`. */
  function tokenAnswer(request: StubRequest): {
    status: number;
    body?: unknown;
    headers?: Record<string, string>;
  } {
    const tenantId = new URLSearchParams(request.body).get("resource")?.replace("urn:fundus:tenant:", "");
    const claims = { iss: `${url}/`, tenantId, sub: "product" };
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
    credentials: ReturnType<typeof createServiceCredentials>;
  } {
    return {
      platformUrl: url,
      credentials: createServiceCredentials({
        platformUrl: url,
        serviceSlug: "product",
        authentication: { clientSecret: "secret" },
      }),
    };
  }

  it("publishes events to the platform with the credential of their tenant, idempotently", async () => {
    const accepted = new Map<string, string>();
    answer = (request) => {
      const key = request.headers["idempotency-key"] ?? "";
      const earlier = accepted.get(key);
      if (earlier !== undefined && earlier !== request.body)
        return { status: 409, body: { errors: [{ code: "conflict" }] } };
      accepted.set(key, request.body);
      return {
        status: earlier === undefined ? 201 : 200,
        body: { data: { type: "events", id: key } },
      };
    };
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
    // The key of every delivery is the id of its outbox message, the same on the retry.
    const messages = await storedMessages();
    const keyOf = (index: number): string | undefined =>
      messages.find((message) => message.payload.event?.id === events[index]?.id)?.id;
    expect(posts.map((post) => post.headers["idempotency-key"])).toEqual([
      keyOf(0),
      keyOf(1),
      keyOf(0),
      keyOf(1),
    ]);
    expect((await storedMessages()).every((message) => message.status === "processed")).toBe(true);
  });

  it("carries the trace of the publishing span over the outbox to the platform", async () => {
    answer = (request) => ({
      status: 201,
      body: { data: { type: "events", id: request.headers["idempotency-key"] } },
    });
    const exporter = new InMemorySpanExporter();
    const provider = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter })] });
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
    const dispatcher = dispatcherOf({
      outbox,
      targets: { events: { platform: platformEventTarget(platformInput()) } },
      telemetry: { tracer: provider.getTracer("test") },
    });
    const traceparent = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
    const event = await inTenantTransaction(
      TENANT_A,
      (transaction) =>
        outbox.emitEvent(transaction, { type: "product.server_created", actor: ACTOR, data: {} }),
      traceparent,
    );

    expect(event.traceparent).toBe(traceparent);
    expect(await dispatcher.dispatchBatch()).toBe(1);

    await provider.forceFlush();
    const [span] = exporter.getFinishedSpans();
    expect(span).toMatchObject({
      name: "outbox.event",
      attributes: { "fundus.event.type": "product.server_created" },
    });
    expect(span?.spanContext().traceId).toBe("4bf92f3577b34da6a3ce929d0e0e4736");
    expect(span?.links.map((link) => link.context.spanId)).toEqual(["00f067aa0ba902b7"]);
    const [post] = requests.filter((request) => request.path === "/api/platform/v1/events");
    // The request continues the span of the delivery, the body names the span that published the event.
    expect(post?.headers["traceparent"]).toBe(
      `00-4bf92f3577b34da6a3ce929d0e0e4736-${span?.spanContext().spanId}-01`,
    );
    expect(JSON.parse(post?.body ?? "{}")).toMatchObject({ data: { attributes: { traceparent } } });
  });

  it("fails a delivery the platform answers with 409 until it is dead", async () => {
    answer = () => ({
      status: 409,
      body: { errors: [{ status: "409", code: "conflict", detail: "Other content." }] },
    });
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
            body: { data: { type: "relationship-updates", id: "01900000-001b-7310-8000-000000000000" } },
          }
        : { status: 204, headers: { "fundus-zedtoken": "zed_delete" } };
    const written: IWrittenZedToken[] = [];
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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
      relationship: {
        resource: "product/server:srv_1",
        relation: "owner",
        subject: "user:01900000-0000-7310-8000-000000000000",
      },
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
    expect(calls[0]?.headers["idempotency-key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
    );
    expect(written).toEqual([
      {
        tenantId: TENANT_A,
        messageId: calls[0]?.headers["idempotency-key"],
        resource: "srv_1",
        zedToken: "zed_write",
      },
      {
        tenantId: TENANT_A,
        messageId: expect.stringMatching(
          /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
        ),
        zedToken: "zed_delete",
      },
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
    const outbox = defineOutbox({ table: TABLE, eventTargets: ["platform"] });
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

    expect(await dispatcher.applyQueuedRelationships({ tenantId: TENANT_A })).toEqual({ isApplied: false });

    expect(requests.filter((request) => request.path !== "/api/platform/v1/auth/oauth/token")).toEqual([]);
    expect((await storedMessages())[0]).toMatchObject({ status: "dead" });
  });
});

/** String relationship targets that all fail or all succeed, with an event target. */
function relationshipTargets(fail: boolean): ICreateOutboxDispatcherArgs<string, string>["targets"] {
  const apply = async (): Promise<IResult<void, Error>> =>
    fail ? { isOk: false, error: new Error("refused") } : ok(undefined);
  return { events: { platform: async () => ok(undefined) }, relationships: { write: apply, delete: apply } };
}

/** A relationship target whose writes and deletes are all refused. */
function refusingRelationships(): IRelationshipTarget<string, string> {
  const refuse = async (): Promise<IResult<void, Error>> => ({ isOk: false, error: new Error("refused") });
  return { write: refuse, delete: refuse };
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
