import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IWebhookStatus } from "./IWebhookStatus.ts";

/** A subscription's new status. */
export interface IWebhookStatusChange {
  /** The subscription as read; the change is sent against this version. */
  readonly subscription: IVersionedWebhookSubscription;
  /** The new status. */
  readonly status: IWebhookStatus;
}
