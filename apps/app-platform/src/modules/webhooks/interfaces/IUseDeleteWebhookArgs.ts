import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** The arguments of `useDeleteWebhook`. */
export interface IUseDeleteWebhookArgs {
  /** The subscription as read. */
  readonly subscription: VersionedWebhookSubscription;
  /** Closes the confirmation once the platform answered. */
  readonly onSettled: () => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
