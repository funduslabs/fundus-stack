import { attempt, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { formatTraceparent } from "../../http/services/formatTraceparent.ts";
import { startPollingWorker } from "./startPollingWorker.ts";
import { applyQueuedTenantRelationships } from "./applyQueuedTenantRelationships.ts";
import { dispatchClaimedMessage } from "./dispatchClaimedMessage.ts";
import type { IApplyQueuedRelationshipsArgs } from "../interfaces/IApplyQueuedRelationshipsArgs.ts";
import type { IOutboxDispatcher } from "../interfaces/IOutboxDispatcher.ts";
import type { IOutboxDispatcherContext } from "../interfaces/IOutboxDispatcherContext.ts";
import type { ICreateOutboxDispatcherArgs } from "../interfaces/ICreateOutboxDispatcherArgs.ts";
import type { IOutboxMessage } from "../interfaces/IOutboxMessage.ts";
import type { IQueuedRelationshipsOutcome } from "../interfaces/IQueuedRelationshipsOutcome.ts";
import { OUTBOX_DISPATCHER_DEFAULTS } from "../constants/OUTBOX_DISPATCHER_DEFAULTS.ts";
import { PURGE_INTERVAL_MS } from "../constants/PURGE_INTERVAL_MS.ts";
import { purgeProcessedMessages } from "./purgeProcessedMessages.ts";
import { claimMessagesStatement } from "./claimMessagesStatement.ts";

/**
 * Creates the dispatcher of an outbox. Every replica runs
 * one: it claims due messages with a lease and `FOR UPDATE SKIP LOCKED`, so
 * replicas never work on the same message at once, delivers them in commit
 * order to their targets (relationship changes of a tenant strictly one
 * after the other), retries failures with exponential backoff, sets
 * a message `dead` after `maxAttempts` and deletes processed messages
 * after `retentionMs`. Delivery is at least once. Every message is
 * delivered in a span of its own; an event's continues the trace of the
 * span that published it. Every event target of
 * the outbox needs a target here.
 *
 * @param input - The outbox, its targets, the database access, the logger and the optional tuning of batches, retries and retention.
 * @returns The dispatcher, or `invalid_config` when an event target of the outbox has no target in `targets`.
 */
export function createOutboxDispatcher<TUpdate, TFilter>(
  input: ICreateOutboxDispatcherArgs<TUpdate, TFilter>,
): IResult<IOutboxDispatcher, IError<"invalid_config">> {
  const { outbox, targets, logger } = input;
  const missing = outbox.eventTargets.filter((name) => !Object.hasOwn(targets.events, name));
  if (missing.length > 0)
    return err({ code: "invalid_config", detail: `No event target for ${missing.join(", ")}.` });
  const context = { input, table: outbox.table, settings: settingsOf(input) };
  const purgeProcessed = (): Promise<number> =>
    purgeProcessedMessages(input.execute, context.table, context.settings.retentionMs);
  const purgeNowAndThen = throttledPurgeOf(context, purgeProcessed);
  return ok({
    dispatchBatch: () => dispatchBatch(context),
    purgeProcessed,
    applyQueuedRelationships: (args) => applyQueuedRelationships(context, args),
    start: () =>
      startPollingWorker({
        runRound: async (trace) => {
          await purgeNowAndThen();
          return (await dispatchBatch(context, formatTraceparent(trace))) === 0 ? "idle" : "more";
        },
        intervalMs: context.settings.pollMs,
        logger,
        name: "outbox",
        ...(input.telemetry === undefined ? {} : { telemetry: input.telemetry }),
      }),
  });
}

/** The settings of the arguments, each with its default. */
function settingsOf<TUpdate, TFilter>(
  input: ICreateOutboxDispatcherArgs<TUpdate, TFilter>,
): IOutboxDispatcherContext<TUpdate, TFilter>["settings"] {
  return {
    batchSize: input.batchSize ?? OUTBOX_DISPATCHER_DEFAULTS.batchSize,
    maxAttempts: input.maxAttempts ?? OUTBOX_DISPATCHER_DEFAULTS.maxAttempts,
    leaseMs: input.leaseMs ?? OUTBOX_DISPATCHER_DEFAULTS.leaseMs,
    retryMs: input.retryMs ?? OUTBOX_DISPATCHER_DEFAULTS.retryMs,
    pollMs: input.pollMs ?? OUTBOX_DISPATCHER_DEFAULTS.pollMs,
    retentionMs: input.retentionMs ?? OUTBOX_DISPATCHER_DEFAULTS.retentionMs,
  };
}

/** Claims one batch and delivers it; messages without a trace of their own continue the round's. */
async function dispatchBatch<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  roundTraceparent?: string,
): Promise<number> {
  const { input, table, settings } = context;
  const messages = await input.execute<IOutboxMessage<TUpdate, TFilter>>(
    claimMessagesStatement(table, {
      leaseMs: settings.leaseMs,
      limit: settings.batchSize,
      isWithoutRelationships: !isRelationshipTargetReady(context),
    }),
  );
  for (const message of messages) await dispatchClaimedMessage(context, message, roundTraceparent);
  return messages.length;
}

/** Whether relationship changes may be claimed now (`isRelationshipTargetReady`). */
function isRelationshipTargetReady<TUpdate, TFilter>({
  input,
}: IOutboxDispatcherContext<TUpdate, TFilter>): boolean {
  return input.isRelationshipTargetReady?.() ?? true;
}

/** Applies a tenant's queued relationship changes; a failure is logged and not applied, nor is anything while the target is not ready. */
async function applyQueuedRelationships<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  { tenantId, messageIds = [] }: IApplyQueuedRelationshipsArgs,
): Promise<IQueuedRelationshipsOutcome> {
  if (!isRelationshipTargetReady(context)) return { isApplied: false };
  const { input, table, settings } = context;
  const dispatch = (message: IOutboxMessage<TUpdate, TFilter>): Promise<boolean> =>
    dispatchClaimedMessage(context, message);
  const applied = await attempt(() =>
    applyQueuedTenantRelationships(
      { execute: input.execute, table, leaseMs: settings.leaseMs, dispatch },
      tenantId,
      messageIds,
    ),
  );
  if (applied.isOk) return applied.value;
  input.logger.warn("queued relationships not applied", { tenantId, error: applied.error });
  return { isApplied: false };
}

/** Purges at most once per `PURGE_INTERVAL_MS`; a failure is logged. */
function throttledPurgeOf<TUpdate, TFilter>(
  context: IOutboxDispatcherContext<TUpdate, TFilter>,
  purgeProcessed: () => Promise<number>,
): () => Promise<void> {
  let lastPurge = 0;
  return async () => {
    if (Date.now() - lastPurge < PURGE_INTERVAL_MS) return;
    lastPurge = Date.now();
    const purged = await attempt(purgeProcessed);
    if (!purged.isOk) context.input.logger.warn("outbox purge failed", { error: purged.error });
  };
}
