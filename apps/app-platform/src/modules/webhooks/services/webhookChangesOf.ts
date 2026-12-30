import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IWebhookChanges } from "../interfaces/IWebhookChanges.ts";
import type { IWebhookInput } from "../interfaces/IWebhookInput.ts";
import { webhookDraftOf } from "./webhookDraftOf.ts";

/**
 * What differs from the subscription. Only that is sent: the platform checks
 * every event type it gets, so one of a product that is no longer enabled
 * would otherwise refuse a new URL.
 *
 * @param subscription The subscription the form was opened with.
 * @param input The entries of the form.
 * @returns The changes; empty when there are none.
 */
export function webhookChangesOf(subscription: IWebhookSubscription, input: IWebhookInput): IWebhookChanges {
  const current = webhookDraftOf(subscription);
  const hasSameEventTypes =
    current.eventTypes.length === input.eventTypes.length &&
    current.eventTypes.every((eventType) => input.eventTypes.includes(eventType));
  return {
    ...(input.url === current.url ? {} : { url: input.url }),
    ...(input.description === current.description ? {} : { description: input.description }),
    ...(hasSameEventTypes ? {} : { eventTypes: [...input.eventTypes] }),
  };
}
