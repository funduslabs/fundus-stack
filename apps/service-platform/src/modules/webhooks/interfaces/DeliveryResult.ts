import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * A delivery and the resources `include` asked for.
 */
export interface DeliveryResult {
  /** The delivery. */
  readonly delivery: WebhookDelivery;
  /** The included subscriptions. */
  readonly included: readonly JsonApiResource[];
}
