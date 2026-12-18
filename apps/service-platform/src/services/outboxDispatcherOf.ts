import { deleteRelationships, writeRelationships } from "@fundusstack/authz";
import { ok } from "@fundusstack/core";
import { createOutboxDispatcher, type OutboxDispatcher } from "@fundusstack/events-server";
import { withOutboxDispatcherTransaction } from "../repositories/withOutboxDispatcherTransaction.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { executeStatement } from "../repositories/executeStatement.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";
import { tracedContextOf } from "./tracedContextOf.ts";

/**
 * The dispatcher of the platform's outbox: every statement in its own
 * transaction under the `outbox_dispatcher` policy; events go to the
 * modules' event consumers in order, in the span of the message, which
 * continues the trace of the span that published the event, relationship changes straight to
 * SpiceDB. Settings from `outbox` and `durations` of the configuration.
 */
export function outboxDispatcherOf(context: ApplicationContext): OutboxDispatcher {
  const { config } = context;
  const dispatcher = createOutboxDispatcher({
    outbox: platformOutbox,
    execute: (statement) =>
      withOutboxDispatcherTransaction(context, (database) => executeStatement(database, statement)),
    targets: {
      events: {
        [CONSUMERS_TARGET]: async ({ event, trace }) => {
          const traced = tracedContextOf(context, trace);
          for (const consume of context.outboxConsumers.events) {
            const consumed = await consume(traced, event);
            if (consumed !== undefined && !consumed.isOk) return consumed;
          }
          return ok(undefined);
        },
      },
      relationships: {
        write: async ({ updates }) => {
          unwrapSpiceDb(await writeRelationships(context, { updates }));
          return ok(undefined);
        },
        delete: async ({ filter }) => {
          unwrapSpiceDb(await deleteRelationships(context, { filter }));
          return ok(undefined);
        },
      },
    },
    logger: context.logger,
    telemetry: context.telemetry,
    batchSize: config.outbox.batchSize,
    maxAttempts: config.outbox.maxAttempts,
    leaseMs: config.durations.outboxLease,
    retryMs: config.durations.outboxRetry,
    pollMs: config.durations.outboxPoll,
    retentionMs: config.durations.outboxRetention,
  });
  // A bridge until service-platform handles results (FUN-268): every target is given, so this does not fail.
  if (!dispatcher.isOk) throw new Error(dispatcher.error.detail);
  return dispatcher.value;
}
