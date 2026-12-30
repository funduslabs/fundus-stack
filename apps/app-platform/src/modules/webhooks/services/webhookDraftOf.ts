import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";

/**
 * What the form holds when it opens for an existing webhook.
 *
 * @param subscription The subscription as read.
 * @returns The current values.
 */
export function webhookDraftOf(subscription: IWebhookSubscription): IWebhookDraft {
  return {
    url: subscription.url ?? "",
    description: subscription.description ?? "",
    eventTypes: subscription.eventTypes ?? [],
  };
}
