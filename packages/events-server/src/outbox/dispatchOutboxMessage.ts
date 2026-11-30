import type { ClaimedMessage } from "./interfaces/ClaimedMessage.ts";
import type { OutboxHandling } from "./interfaces/OutboxHandling.ts";

/**
 * Works off one claimed outbox message and records the outcome:
 * processed, or failed (and due again after the backoff the service
 * chooses). Never throws, so one message cannot stop a batch.
 */
export async function dispatchOutboxMessage<TMessage extends ClaimedMessage>(
  handling: OutboxHandling<TMessage>,
  message: TMessage,
): Promise<void> {
  try {
    await handling.process(message);
    await handling.markProcessed(message);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    handling.logger.warn("outbox message failed", {
      messageId: message.id,
      attempts: message.attempts,
      reason,
    });
    await handling.markFailed({ message, error: reason }).catch((failure: unknown) => {
      handling.logger.warn("outbox failure not recorded", {
        messageId: message.id,
        reason: failure instanceof Error ? failure.message : String(failure),
      });
    });
  }
}
