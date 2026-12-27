import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IClaimedMessage } from "../interfaces/IClaimedMessage.ts";
import type { IOutboxHandling } from "../interfaces/IOutboxHandling.ts";

/**
 * Works off one claimed outbox message and records the outcome:
 * processed, or failed (and due again after the backoff the service
 * chooses). Never throws, so one message cannot stop a batch. Of the
 * failure only its name and code are stored, never its message (policy
 * § 10.6 (3)).
 *
 * @param handling - How the service works off the message and records the outcome.
 * @param message - The claimed message to work off.
 */
export async function dispatchOutboxMessage<TMessage extends IClaimedMessage>(
  handling: IOutboxHandling<TMessage>,
  message: TMessage,
): Promise<void> {
  const processed = await processAndMark(handling, message);
  if (processed.isOk) return;
  const { error } = processed;
  // The last attempt failed for good; before it, the backoff recovers.
  const isLast = handling.maxAttempts !== undefined && message.attempts >= handling.maxAttempts;
  handling.logger[isLast ? "error" : "warn"]("outbox message failed", {
    messageId: message.id,
    attempts: message.attempts,
    error,
  });
  const recorded = await attempt(() => handling.markFailed({ message, error: reasonOf(error) }));
  if (!recorded.isOk) {
    handling.logger.warn("outbox failure not recorded", { messageId: message.id, error: recorded.error });
  }
}

/** Processes a message and marks it processed; a failed result or a rejection of either is the failure. */
async function processAndMark<TMessage extends IClaimedMessage>(
  handling: IOutboxHandling<TMessage>,
  message: TMessage,
): Promise<IResult<void, unknown>> {
  const processed = await attempt(() => handling.process(message));
  if (!processed.isOk) return processed;
  if (!processed.value.isOk) return err(processed.value.error);
  const marked = await attempt(() => handling.markProcessed(message));
  return marked.isOk ? ok(undefined) : marked;
}

/** What is stored of a failure: the error's name, or the value's type, and its code when it has one. */
function reasonOf(error: unknown): string {
  const name = error instanceof Error ? error.name : typeof error;
  const code: unknown = typeof error === "object" && error !== null ? Reflect.get(error, "code") : undefined;
  return typeof code === "string" || typeof code === "number" ? `${name} ${code}` : name;
}
