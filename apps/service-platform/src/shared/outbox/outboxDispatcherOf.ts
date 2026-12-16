import { deleteRelationships, writeRelationships } from "@fundusstack/authz";
import { createOutboxDispatcher, type OutboxDispatcher } from "@fundusstack/events-server";
import { withOutboxDispatcherTransaction } from "../database/withOutboxDispatcherTransaction.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { executeStatement } from "./executeStatement.ts";
import { CONSUMERS_TARGET, platformOutbox } from "./platformOutbox.ts";
import { unwrapSpiceDb } from "../authorization/unwrapSpiceDb.ts";

/**
 * The dispatcher of the platform's outbox: every statement in its own
 * transaction under the `outbox_dispatcher` policy; events go to the
 * modules' event consumers in order, relationship changes straight to
 * SpiceDB. Settings from `outbox` and `durations` of the configuration.
 */
export function outboxDispatcherOf(context: ApplicationContext): OutboxDispatcher {
  const { config } = context;
  return createOutboxDispatcher({
    outbox: platformOutbox,
    execute: (statement) =>
      withOutboxDispatcherTransaction(context, (database) => executeStatement(database, statement)),
    targets: {
      events: {
        [CONSUMERS_TARGET]: async ({ event }) => {
          for (const consume of context.outboxConsumers.events) await consume(context, event);
        },
      },
      relationships: {
        write: async ({ updates }) => {
          unwrapSpiceDb(await writeRelationships(context, { updates }));
        },
        delete: async ({ filter }) => {
          unwrapSpiceDb(await deleteRelationships(context, { filter }));
        },
      },
    },
    logger: context.logger,
    batchSize: config.outbox.batchSize,
    maxAttempts: config.outbox.maxAttempts,
    leaseMs: config.durations.outboxLease,
    retryMs: config.durations.outboxRetry,
    pollMs: config.durations.outboxPoll,
    retentionMs: config.durations.outboxRetention,
  });
}
