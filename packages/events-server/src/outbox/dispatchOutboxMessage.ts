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
    // The last attempt failed for good; before it, the backoff recovers.
    const isLast = handling.maxAttempts !== undefined && message.attempts >= handling.maxAttempts;
    handling.logger[isLast ? "error" : "warn"]("outbox message failed", {
      messageId: message.id,
      attempts: message.attempts,
      error,
    });
    await handling.markFailed({ message, error: reason }).catch((failure: unknown) => {
      handling.logger.warn("outbox failure not recorded", { messageId: message.id, error: failure });
    });
  }
}
