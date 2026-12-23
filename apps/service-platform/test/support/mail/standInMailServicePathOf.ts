import { webhookReceiverPathOf } from "../webhooks/webhookReceiverPathOf.ts";

/**
 * The path of a scenario's stand-in mail service at the webhook receiver,
 * the URL of the mail service the platform appends `/mails` to.
 */
export function standInMailServicePathOf(scenarioId: string): string {
  return `${webhookReceiverPathOf(scenarioId)}/mail-service`;
}
