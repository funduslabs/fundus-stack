import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import type { RefObject } from "react";

/** Props of `WebhookOverview`. */
export interface IWebhookOverviewProps {
  /** The subscription with its ETag. */
  readonly subscription: IVersionedWebhookSubscription;
  /** The button that rotates the secret, where focus returns after the new secret. */
  readonly rotateButton: RefObject<HTMLButtonElement | null>;
  /** Shows a new secret; held by the page so it outlives this view. */
  readonly onSecret: (secret: string) => void;
}
