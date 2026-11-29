import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ClaimedOutboxMessage } from "./interfaces/ClaimedOutboxMessage.ts";
import { processOutboxMessage } from "./processOutboxMessage.ts";
import { claimOutboxMessages } from "./repositories/claimOutboxMessages.ts";
import { markOutboxMessageFailed } from "./repositories/markOutboxMessageFailed.ts";
import { markOutboxMessageProcessed } from "./repositories/markOutboxMessageProcessed.ts";

/**
 * Claims one batch of due messages and works them off one after another.
 * Returns how many messages it claimed.
 */
export async function dispatchOutboxBatch(context: ApplicationContext): Promise<number> {
  const messages = await claimOutboxMessages(context);
  for (const message of messages) await dispatchMessage(context, message);
  return messages.length;
}

/** Works off one message and records the outcome. */
async function dispatchMessage(context: ApplicationContext, message: ClaimedOutboxMessage): Promise<void> {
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
    await markOutboxMessageFailed(context, { message, error: reason });
  }
}
