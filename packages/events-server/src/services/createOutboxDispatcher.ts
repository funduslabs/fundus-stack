import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { formatTraceparent, runInSpan } from "@fundusstack/server";
import { exponentialBackoff } from "./exponentialBackoff.ts";
import { startPollingWorker } from "./startPollingWorker.ts";
import { applyQueuedTenantRelationships } from "./applyQueuedTenantRelationships.ts";
import { deliverOutboxMessage } from "./deliverOutboxMessage.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import type { IOutboxDispatcher } from "../interfaces/IOutboxDispatcher.ts";
import type { ICreateOutboxDispatcherArgs } from "../interfaces/ICreateOutboxDispatcherArgs.ts";
import type { IOutboxMessage } from "../interfaces/IOutboxMessage.ts";
import { OUTBOX_DISPATCHER_DEFAULTS } from "../constants/OUTBOX_DISPATCHER_DEFAULTS.ts";
import { PURGE_INTERVAL_MS } from "../constants/PURGE_INTERVAL_MS.ts";
import { purgeProcessedMessages } from "./purgeProcessedMessages.ts";
import { claimMessagesStatement } from "./claimMessagesStatement.ts";
import { markFailedStatement } from "./markFailedStatement.ts";
import { markProcessedStatement } from "./markProcessedStatement.ts";
import { renewClaimStatement } from "./renewClaimStatement.ts";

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
  input: ICreateOutboxDispatcherArgs<TUpdate, TFilter>,
): IResult<IOutboxDispatcher, IError<"invalid_config">> {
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
  /**
   * Delivers one message by its kind, in a span of its own: an event's
   * continues the event's `traceparent` and links to it, any other is a
   * child of the round that claimed it.
   */
  const process = (
    message: IOutboxMessage<TUpdate, TFilter>,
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
  const holdsClaim = async (message: IOutboxMessage<TUpdate, TFilter>): Promise<boolean> => {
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
  const dispatch = async (
    message: IOutboxMessage<TUpdate, TFilter>,
    roundTraceparent?: string,
  ): Promise<boolean> => {
    if (!(await holdsClaim(message))) return false;
    let isDelivered = false;
    await dispatchOutboxMessage(
      {
        process: async (claimed) => {
          const processed = await process(claimed, roundTraceparent);
          isDelivered = processed.isOk;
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
              isDead: claimed.attempts >= settings.maxAttempts,
              delayMs: exponentialBackoff({ baseMs: settings.retryMs, attempts: claimed.attempts }),
              error,
            }),
          );
        },
        // The kind, target and event type say which consumer failed; all are names in code.
        logger: logger.child(failureFieldsOf(message)),
        maxAttempts: settings.maxAttempts,
      },
      message,
    );
    return isDelivered;
  };

  /** Claims one batch and delivers it; messages without a trace of their own continue the round's. */
  const dispatchBatch = async (roundTraceparent?: string): Promise<number> => {
    const messages = await execute<IOutboxMessage<TUpdate, TFilter>>(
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
      return { isApplied: false };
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

/** What a log entry of a failed message says about it: its kind and, of an event, the target and the type. */
function failureFieldsOf<TUpdate, TFilter>(
  message: IOutboxMessage<TUpdate, TFilter>,
): Record<string, string> {
  const { payload } = message;
  if (payload.kind !== "event") return { kind: payload.kind };
  return {
    kind: payload.kind,
    eventType: payload.event.type,
    ...(payload.target === undefined ? {} : { eventTarget: payload.target }),
  };
}
