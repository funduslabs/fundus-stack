import { deleteRelationships, writeRelationships } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createOutboxDispatcher, type OutboxDispatcher } from "@fundusstack/events-server";
import { withOutboxDispatcherTransaction } from "../repositories/withOutboxDispatcherTransaction.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { executeStatement } from "../repositories/executeStatement.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { tracedContextOf } from "./tracedContextOf.ts";
import { internalError } from "./internalError.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";

/**
 * The dispatcher of the platform's outbox: every statement in its own
 * transaction under the `outbox_dispatcher` policy; events go to the
 * modules' event consumers in order, in the span of the message, which
 * continues the trace of the span that published the event, relationship changes straight to
 * SpiceDB. Settings from `outbox` and `durations` of the configuration.
 */
export function outboxDispatcherOf(context: ApplicationContext): IResult<OutboxDispatcher, RequestError> {
  const { config } = context;
  const dispatcher = createOutboxDispatcher({
    outbox: usePlatformOutbox(),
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
          const written = await writeRelationships(context, { updates });
          return written.isOk ? ok(undefined) : err(spiceDbFailure(written.error));
        },
        delete: async ({ filter }) => {
          const deleted = await deleteRelationships(context, { filter });
          return deleted.isOk ? ok(undefined) : err(spiceDbFailure(deleted.error));
        },
      },
    },
    logger: context.logger,
    telemetry: useTelemetry(),
    batchSize: config.outbox.batchSize,
    maxAttempts: config.outbox.maxAttempts,
    leaseMs: config.durations.outboxLease,
    retryMs: config.durations.outboxRetry,
    pollMs: config.durations.outboxPoll,
    retentionMs: config.durations.outboxRetention,
  });
  return dispatcher.isOk ? dispatcher : err(internalError(dispatcher.error.detail));
}
