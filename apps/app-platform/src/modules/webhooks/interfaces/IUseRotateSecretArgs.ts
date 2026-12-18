import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** The arguments of `useRotateSecret`. */
export interface IUseRotateSecretArgs {
  /** The subscription as read. */
  readonly subscription: IVersionedWebhookSubscription;
  /** Gets the new secret, which the platform answers only once. */
  readonly onRotated: (secret: string) => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
