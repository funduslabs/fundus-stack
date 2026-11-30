import { exponentialBackoff } from "@fundusstack/events-server";
import { and, eq } from "drizzle-orm";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import { withOutboxDispatcherTransaction } from "../../database/withOutboxDispatcherTransaction.ts";
import type { OutboxMessageFailure } from "../interfaces/OutboxMessageFailure.ts";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * Records a failed attempt: the message is due again after
 * `durations.outboxRetry`, doubled with every attempt, and is `dead` after
 * `outbox.maxAttempts`.
 */
export async function markOutboxMessageFailed(
  context: ApplicationContext,
  input: OutboxMessageFailure,
): Promise<void> {
  const { message, error } = input;
  const dead = message.attempts >= context.config.outbox.maxAttempts;
  const delayMs = exponentialBackoff({
    baseMs: context.config.durations.outboxRetry,
    attempts: message.attempts,
  });
  await withOutboxDispatcherTransaction(context, (database) =>
    database
      .update(outboxMessage)
      .set({
        status: dead ? "dead" : "pending",
        availableAt: new Date(Date.now() + delayMs),
        lockedUntil: null,
        lastError: error,
      })
      .where(and(eq(outboxMessage.tenantId, message.tenantId), eq(outboxMessage.id, message.id))),
  );
}
