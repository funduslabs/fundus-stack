import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import { claimOutboxMessages } from "./repositories/claimOutboxMessages.ts";

/**
 * Claims one batch of due messages and works them off one after another.
 * Returns how many messages it claimed.
 */
export async function dispatchOutboxBatch(context: ApplicationContext): Promise<number> {
  const messages = await claimOutboxMessages(context);
  for (const message of messages) await dispatchOutboxMessage(context, message);
  return messages.length;
}
