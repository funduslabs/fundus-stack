import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { formatTraceparent, runInSpan } from "@fundusstack/server";
import { exponentialBackoff } from "../workers/exponentialBackoff.ts";
import { startPollingWorker } from "../workers/startPollingWorker.ts";
import { applyQueuedTenantRelationships } from "./applyQueuedTenantRelationships.ts";
import { deliverOutboxMessage } from "./deliverOutboxMessage.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import type { OutboxDispatcher } from "./interfaces/OutboxDispatcher.ts";
import type { OutboxDispatcherInput } from "./interfaces/OutboxDispatcherInput.ts";
import type { OutboxMessage } from "./interfaces/OutboxMessage.ts";
import { OUTBOX_DISPATCHER_DEFAULTS } from "./OUTBOX_DISPATCHER_DEFAULTS.ts";
import { PURGE_INTERVAL_MS } from "./PURGE_INTERVAL_MS.ts";
import { purgeProcessedMessages } from "./purgeProcessedMessages.ts";
import { claimMessagesStatement } from "./statements/claimMessagesStatement.ts";
import { markFailedStatement } from "./statements/markFailedStatement.ts";
import { markProcessedStatement } from "./statements/markProcessedStatement.ts";
import { renewClaimStatement } from "./statements/renewClaimStatement.ts";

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
    batchSize: input.batchSize ?? OUTBOX_DISPATCHER_DEFAULTS.batchSize,
    maxAttempts: input.maxAttempts ?? OUTBOX_DISPATCHER_DEFAULTS.maxAttempts,
    leaseMs: input.leaseMs ?? OUTBOX_DISPATCHER_DEFAULTS.leaseMs,
    retryMs: input.retryMs ?? OUTBOX_DISPATCHER_DEFAULTS.retryMs,
    pollMs: input.pollMs ?? OUTBOX_DISPATCHER_DEFAULTS.pollMs,
    retentionMs: input.retentionMs ?? OUTBOX_DISPATCHER_DEFAULTS.retentionMs,
  };
  const missing = outbox.eventTargets.filter((name) => !Object.hasOwn(targets.events, name));
  if (missing.length > 0)
    return err({ code: "invalid_config", detail: `No event target for ${missing.join(", ")}.` });
  const table = outbox.table;
  type Message = OutboxMessage<TUpdate, TFilter>;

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
    return runInSpan(input.telemetry, span, (trace) => deliverOutboxMessage(input, message, trace));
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

  const purgeProcessed = (): Promise<number> => purgeProcessedMessages(execute, table, settings.retentionMs);

  let lastPurge = 0;
  /** Purges at most once per `PURGE_INTERVAL_MS`; a failure is logged. */
  const purgeNowAndThen = async (): Promise<void> => {
    if (Date.now() - lastPurge < PURGE_INTERVAL_MS) return;
    lastPurge = Date.now();
    const purged = await attempt(purgeProcessed);
    if (!purged.isOk) logger.warn("outbox purge failed", { error: purged.error });
  };

  return ok({
    dispatchBatch: () => dispatchBatch(),
    purgeProcessed,
    applyQueuedRelationships: async ({ tenantId, messageIds = [] }) => {
      const applied = await attempt(() =>
        applyQueuedTenantRelationships(
          { execute, table, leaseMs: settings.leaseMs, dispatch },
          tenantId,
          messageIds,
        ),
      );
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
