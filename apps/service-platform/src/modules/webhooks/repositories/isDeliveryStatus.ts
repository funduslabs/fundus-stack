import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";

/**
 * Whether a `filter[status]` value is a status of deliveries; other values
 * match no delivery.
 *
 * @param status - The value of the filter.
 * @returns Whether it is a status.
 */
export function isDeliveryStatus(status: string): status is IWebhookDelivery["status"] {
  return status === "pending" || status === "succeeded" || status === "failed" || status === "dead";
}
