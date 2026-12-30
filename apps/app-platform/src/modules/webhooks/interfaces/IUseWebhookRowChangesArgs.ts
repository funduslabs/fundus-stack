import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** The arguments of `useWebhookRowChanges`. */
export interface IUseWebhookRowChangesArgs {
  /** Opens the form that changes the webhook. */
  readonly onEdit: (subscription: IVersionedWebhookSubscription) => void;
  /** Asks before the secret of the webhook is rotated. */
  readonly onRotate: (subscription: IVersionedWebhookSubscription) => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
