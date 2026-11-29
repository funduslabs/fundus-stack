import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ClaimedOutboxMessage } from "./interfaces/ClaimedOutboxMessage.ts";
import { processOutboxMessage } from "./processOutboxMessage.ts";
import { markOutboxMessageFailed } from "./repositories/markOutboxMessageFailed.ts";
import { markOutboxMessageProcessed } from "./repositories/markOutboxMessageProcessed.ts";

/**
 * Works off one claimed message and records the outcome: processed, or
 * failed and due again after the backoff. Never throws.
 */
export async function dispatchOutboxMessage(
  context: ApplicationContext,
  message: ClaimedOutboxMessage,
): Promise<void> {
  try {
    await processOutboxMessage(context, message);
    await markOutboxMessageProcessed(context, message);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    context.logger.warn("outbox message failed", {
      messageId: message.id,
      attempts: message.attempts,
      reason,
    });
    await markOutboxMessageFailed(context, { message, error: reason }).catch((failure: unknown) => {
      context.logger.warn("outbox failure not recorded", {
        messageId: message.id,
        reason: failure instanceof Error ? failure.message : String(failure),
      });
    });
  }
}
