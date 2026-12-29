import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** What asks before a webhook in the list is changed. */
export interface IWebhookQuestions {
  /** Asks before rotating the secret. */
  readonly askToRotate: (subscription: IVersionedWebhookSubscription) => void;
  /** Asks before deleting the webhook. */
  readonly askToDelete: (subscription: IVersionedWebhookSubscription) => void;
}
