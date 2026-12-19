import { deleteRelationships, writeRelationships } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import {
  createOutboxDispatcher,
  type IEventTarget,
  type IOutboxDispatcher,
} from "@fundusstack/events-server";
import { withOutboxDispatcherTransaction } from "../repositories/withOutboxDispatcherTransaction.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { executeStatement } from "../repositories/executeStatement.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { tracedContextOf } from "./tracedContextOf.ts";
import { internalError } from "./internalError.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";
import type { IOutboxConsumers } from "../interfaces/IOutboxConsumers.ts";

/**
 * The dispatcher of the platform's outbox: every statement in its own
 * transaction under the `outbox_dispatcher` policy; events go to the
 * modules' event consumers (`consumers`) in order, in the span of the message, which
 * continues the trace of the span that published the event, relationship changes straight to
 * SpiceDB. Settings from `outbox` and `durations` of the configuration.
 *
 * @param context - The work context with the database, SpiceDB and the logger.
 * @param consumers - The event consumers of the modules, by event type.
 * @returns The dispatcher, or the error of creating it.
 */
export function outboxDispatcherOf(
  context: IWorkContext,
  consumers: IOutboxConsumers,
): IResult<IOutboxDispatcher, IRequestError> {
  const config = usePlatformConfig();
  const dispatcher = createOutboxDispatcher({
    outbox: usePlatformOutbox(),
    execute: (statement) =>
      withOutboxDispatcherTransaction((database) => executeStatement(database, statement)),
    targets: {
      events: {
        [CONSUMERS_TARGET]: consumersTargetOf(context, consumers),
      },
      relationships: {
        write: async ({ updates }) => {
          const written = await writeRelationships(useSpiceDb(), { updates });
          return written.isOk ? ok(undefined) : err(spiceDbFailure(written.error));
        },
        delete: async ({ filter }) => {
          const deleted = await deleteRelationships(useSpiceDb(), { filter });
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

/** The target of the modules' event consumers: each in order, in the span of the message, until one fails. */
function consumersTargetOf(context: IWorkContext, consumers: IOutboxConsumers): IEventTarget {
  return async ({ event, trace }) => {
    const traced = tracedContextOf(context, trace);
    for (const consume of consumers.events) {
      const consumed = await consume(traced, event);
      if (consumed !== undefined && !consumed.isOk) return consumed;
    }
    return ok(undefined);
  };
}
