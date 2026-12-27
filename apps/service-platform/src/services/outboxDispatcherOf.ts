import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import {
  createOutboxDispatcher,
  type IEventTarget,
  type IOutboxDispatcher,
} from "@fundusstack/server-sdk/events";
import { withOutboxDispatcherTransaction } from "../repositories/withOutboxDispatcherTransaction.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { executeStatement } from "../repositories/executeStatement.ts";
import { CONSUMERS_TARGET } from "../constants/CONSUMERS_TARGET.ts";
import { relationshipTargetOf } from "./relationshipTargetOf.ts";
import { tracedContextOf } from "./tracedContextOf.ts";
import { internalError } from "./internalError.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import type { IOutboxConsumers } from "../interfaces/IOutboxConsumers.ts";

/**
 * The dispatcher of the platform's outbox: every statement in its own
 * transaction under the `outbox_dispatcher` policy; events go to the
 * modules' event consumers (`consumers`) in order, in the span of the message, which
 * continues the trace of the span that published the event, relationship changes straight to
 * SpiceDB (`relationshipTargetOf`), once this replica has written its
 * schema: before that SpiceDB may not know their relations, so they wait
 * without using up attempts. Settings from `outbox` and `durations` of the configuration.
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
      relationships: relationshipTargetOf(),
    },
    isRelationshipTargetReady: () => useProductRegistry().schema !== undefined,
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
