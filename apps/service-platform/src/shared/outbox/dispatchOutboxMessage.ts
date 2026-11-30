import { dispatchOutboxMessage as dispatchMessage } from "@fundusstack/events-server";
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
  await dispatchMessage(
    {
      process: (claimed) => processOutboxMessage(context, claimed),
      markProcessed: (claimed) => markOutboxMessageProcessed(context, claimed),
      markFailed: (failure) => markOutboxMessageFailed(context, failure),
      logger: context.logger,
    },
    message,
  );
}
