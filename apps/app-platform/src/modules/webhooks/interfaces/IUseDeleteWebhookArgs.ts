import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** The arguments of `useDeleteWebhook`. */
export interface IUseDeleteWebhookArgs {
  /** The subscription as read. */
  readonly subscription: IVersionedWebhookSubscription;
  /** Closes the confirmation once the platform answered. */
  readonly onSettled: () => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
