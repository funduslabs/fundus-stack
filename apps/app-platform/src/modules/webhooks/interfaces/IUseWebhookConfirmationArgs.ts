import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";

/** The arguments of `useWebhookConfirmation`. */
export interface IUseWebhookConfirmationArgs {
  /** The subscription as read. */
  readonly subscription: VersionedWebhookSubscription;
  /** Shows a new secret. */
  readonly onSecret: (secret: string) => void;
  /** Reports a failure. */
  readonly onError: (error: unknown) => void;
}
