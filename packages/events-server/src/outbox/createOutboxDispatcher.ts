import { setTimeout as sleep } from "node:timers/promises";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { formatTraceparent, runInSpan, type TraceContext } from "@fundusstack/server";
import { exponentialBackoff } from "../workers/exponentialBackoff.ts";
import { startPollingWorker } from "../workers/startPollingWorker.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import type { EventTarget } from "./interfaces/EventTarget.ts";
import type { OutboxDispatcher } from "./interfaces/OutboxDispatcher.ts";
import type { OutboxDispatcherInput } from "./interfaces/OutboxDispatcherInput.ts";
import type { OutboxEventPayload } from "./interfaces/OutboxEventPayload.ts";
import type { OutboxMessage } from "./interfaces/OutboxMessage.ts";
import type { QueuedRelationshipsOutcome } from "./interfaces/QueuedRelationshipsOutcome.ts";
import { claimMessagesStatement } from "./statements/claimMessagesStatement.ts";
import { claimTenantRelationshipsStatement } from "./statements/claimTenantRelationshipsStatement.ts";
import { countOpenTenantRelationshipsStatement } from "./statements/countOpenTenantRelationshipsStatement.ts";
import { markFailedStatement } from "./statements/markFailedStatement.ts";
import { markProcessedStatement } from "./statements/markProcessedStatement.ts";
import { messageStatusesStatement } from "./statements/messageStatusesStatement.ts";
import { purgeProcessedStatement } from "./statements/purgeProcessedStatement.ts";
import { renewClaimStatement } from "./statements/renewClaimStatement.ts";

/** Defaults of the dispatcher settings. */
const DEFAULTS = {
  batchSize: 20,
  maxAttempts: 10,
  leaseMs: 60_000,
  retryMs: 5000,
  pollMs: 1000,
  retentionMs: 7 * 24 * 60 * 60 * 1000,
};

/** Longest wait of `applyQueuedRelationships` for messages another replica holds. */
const RELATIONSHIP_WAIT_MS = 2000;

/** Pause between two looks at a tenant's open relationship messages. */
const RELATIONSHIP_POLL_MS = 20;

/** Most relationship messages of one tenant claimed at once. */
const RELATIONSHIP_BATCH = 100;

/** Least time between two purges of the loop, busy or idle. */
const PURGE_INTERVAL_MS = 60_000;

/** Most messages one purge statement deletes. */
const PURGE_BATCH = 1000;

/**
 * Creates the dispatcher of an outbox (ADR G-0011 §8.3). Every replica runs
 * one: it claims due messages with a lease and `FOR UPDATE SKIP LOCKED`, so
 * replicas never work on the same message at once, delivers them in commit
 * order to their targets (relationship changes of a tenant strictly one
 * after the other), retries failures with exponential backoff, sets
 * a message `dead` after `maxAttempts` and deletes processed messages
 * after `retentionMs`. Delivery is at least once. Every message is
 * delivered in a span of its own; an event's continues the trace of the
 * span that published it. Every event target of
 * the outbox needs a target here.
 */
export function createOutboxDispatcher<TUpdate, TFilter>(
  input: OutboxDispatcherInput<TUpdate, TFilter>,
): IResult<OutboxDispatcher, IError<"invalid_config">> {
  const { outbox, execute, targets, logger } = input;
  const settings = {
    batchSize: input.batchSize ?? DEFAULTS.batchSize,
    maxAttempts: input.maxAttempts ?? DEFAULTS.maxAttempts,
    leaseMs: input.leaseMs ?? DEFAULTS.leaseMs,
    retryMs: input.retryMs ?? DEFAULTS.retryMs,
    pollMs: input.pollMs ?? DEFAULTS.pollMs,
    retentionMs: input.retentionMs ?? DEFAULTS.retentionMs,
  };
  const missing = outbox.eventTargets.filter((name) => !Object.hasOwn(targets.events, name));
  if (missing.length > 0)
    return err({ code: "invalid_config", detail: `No event target for ${missing.join(", ")}.` });
  const table = outbox.table;
  type Message = OutboxMessage<TUpdate, TFilter>;

  /** The event target of an event message; a message without a name goes to the only target. */
  const eventTargetOf = (payload: OutboxEventPayload): IResult<EventTarget, Error> => {
    const name = payload.target ?? (outbox.eventTargets.length === 1 ? outbox.eventTargets[0] : undefined);
    const target =
      name !== undefined && Object.hasOwn(targets.events, name) ? targets.events[name] : undefined;
    return target === undefined ? err(new Error(`No event target ${name ?? "(none)"}.`)) : ok(target);
  };

  /**
   * Delivers one message by its kind, in a span of its own: an event's
   * continues the event's `traceparent` and links to it, any other is a
   * child of the round that claimed it.
   */
  const process = (
    message: Message,
    roundTraceparent: string | undefined,
  ): Promise<IResult<void, unknown>> => {
    const { payload } = message;
    const span = {
      name: `outbox.${payload.kind}`,
      kind: "consumer" as const,
      traceparent: payload.kind === "event" ? payload.event.traceparent : roundTraceparent,
      attributes: {
        "fundus.outbox.message_id": message.id,
        ...(payload.kind === "event" ? { "fundus.event.type": payload.event.type } : {}),
      },
    };
    return runInSpan(input.telemetry, span, (trace) => deliver(message, trace));
  };

  /** Delivers one message to the target of its kind, with the trace context of its span. */
  const deliver = async (message: Message, trace: TraceContext): Promise<IResult<void, unknown>> => {
    const { payload, tenantId } = message;
    const base = { tenantId, messageId: message.id };
    if (payload.kind === "event") {
      if (payload.event.tenantId !== tenantId) {
        return err(new Error(`The event ${payload.event.id} belongs to another tenant than its message.`));
      }
      const target = eventTargetOf(payload);
      if (!target.isOk) return target;
      return target.value({ messageId: message.id, attempts: message.attempts, event: payload.event, trace });
    }
    if (payload.kind !== "relationshipWrite" && payload.kind !== "relationshipDelete") {
      return err(new Error(`Unknown outbox message kind ${String((payload as { kind?: unknown }).kind)}.`));
    }
    if (targets.relationships === undefined) return err(new Error("The outbox has no relationship target."));
    const resource = payload.resource === undefined ? {} : { resource: payload.resource };
    return payload.kind === "relationshipWrite"
      ? targets.relationships.write({ ...base, updates: payload.updates, ...resource })
      : targets.relationships.delete({ ...base, filter: payload.filter, ...resource });
  };

  /** Whether the claim is still this replica's; extends its lease (`renewClaimStatement`). */
  const holdsClaim = async (message: Message): Promise<boolean> => {
    const renewed = await attempt(() => execute(renewClaimStatement(table, message, settings.leaseMs)));
    if (renewed.isOk) return renewed.value.length > 0;
    logger.warn("outbox claim not renewed", { messageId: message.id, error: renewed.error });
    return false;
  };

  /**
   * Delivers one claimed message and records the outcome, unless its lease
   * ran out meanwhile (then another replica owns it). Never throws; tells
   * whether it was delivered.
   */
  const dispatch = async (message: Message, roundTraceparent?: string): Promise<boolean> => {
    if (!(await holdsClaim(message))) return false;
    let delivered = false;
    await dispatchOutboxMessage(
      {
        process: async (claimed) => {
          const processed = await process(claimed, roundTraceparent);
          delivered = processed.isOk;
          return processed;
        },
        markProcessed: async (claimed) => {
          await execute(markProcessedStatement(table, claimed));
        },
        markFailed: async ({ message: claimed, error }) => {
          await execute(
            markFailedStatement(table, {
              tenantId: claimed.tenantId,
              id: claimed.id,
              attempts: claimed.attempts,
              dead: claimed.attempts >= settings.maxAttempts,
              delayMs: exponentialBackoff({ baseMs: settings.retryMs, attempts: claimed.attempts }),
              error,
            }),
          );
        },
        logger,
        maxAttempts: settings.maxAttempts,
      },
      message,
    );
    return delivered;
  };

  /** Claims one batch and delivers it; messages without a trace of their own continue the round's. */
  const dispatchBatch = async (roundTraceparent?: string): Promise<number> => {
    const messages = await execute<Message>(
      claimMessagesStatement(table, { leaseMs: settings.leaseMs, limit: settings.batchSize }),
    );
    for (const message of messages) await dispatch(message, roundTraceparent);
    return messages.length;
  };

  const purgeProcessed = async (): Promise<number> => {
    let purged = 0;
    for (;;) {
      const [row] = await execute<{ count: number }>(
        purgeProcessedStatement(table, { olderThanMs: settings.retentionMs, limit: PURGE_BATCH }),
      );
      const count = row?.count ?? 0;
      purged += count;
      if (count < PURGE_BATCH) return purged;
    }
  };

  let lastPurge = 0;
  /** Purges at most once per `PURGE_INTERVAL_MS`; a failure is logged. */
  const purgeNowAndThen = async (): Promise<void> => {
    if (Date.now() - lastPurge < PURGE_INTERVAL_MS) return;
    lastPurge = Date.now();
    const purged = await attempt(purgeProcessed);
    if (!purged.isOk) logger.warn("outbox purge failed", { error: purged.error });
  };

  /** Applies the queued relationship changes of a tenant; a failure of the database rejects. */
  const applyQueued = async (
    tenantId: string,
    messageIds: readonly string[],
  ): Promise<QueuedRelationshipsOutcome> => {
    const deadline = Date.now() + RELATIONSHIP_WAIT_MS;
    for (;;) {
      const claim = { leaseMs: settings.leaseMs, limit: RELATIONSHIP_BATCH };
      const claimed = await execute<Message>(claimTenantRelationshipsStatement(table, tenantId, claim));
      for (const message of claimed) {
        if (!(await dispatch(message))) return { applied: false };
      }
      if (messageIds.length > 0) {
        const rows = await execute<{ id: string; status: string }>(
          messageStatusesStatement(table, tenantId, messageIds),
        );
        if (rows.some((row) => row.status === "dead")) return { applied: false };
        if (rows.every((row) => row.status === "processed")) return { applied: true };
      }
      const [open] = await execute<{ pending: number; inBackoff: boolean }>(
        countOpenTenantRelationshipsStatement(table, tenantId),
      );
      if ((open?.pending ?? 0) === 0) return { applied: messageIds.length === 0 };
      if (open?.inBackoff === true) return { applied: false };
      if (claimed.length > 0) continue;
      if (Date.now() > deadline) return { applied: false };
      await sleep(RELATIONSHIP_POLL_MS);
    }
  };

  return ok({
    dispatchBatch: () => dispatchBatch(),
    purgeProcessed,
    applyQueuedRelationships: async ({ tenantId, messageIds = [] }) => {
      const applied = await attempt(() => applyQueued(tenantId, messageIds));
      if (applied.isOk) return applied.value;
      logger.warn("queued relationships not applied", { tenantId, error: applied.error });
      return { applied: false };
    },
    start: () =>
      startPollingWorker({
        runRound: async (trace) => {
          await purgeNowAndThen();
          return (await dispatchBatch(formatTraceparent(trace))) === 0 ? "idle" : "more";
        },
        intervalMs: settings.pollMs,
        logger,
        name: "outbox",
        ...(input.telemetry === undefined ? {} : { telemetry: input.telemetry }),
      }),
  });
}
