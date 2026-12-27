import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IWebhookDelivery } from "./IWebhookDelivery.ts";

/**
 * A delivery and the resources `include` asked for.
 */
export interface IDeliveryResult {
  /** The delivery. */
  readonly delivery: IWebhookDelivery;
  /** The included subscriptions. */
  readonly included: readonly IJsonApiResource[];
}
