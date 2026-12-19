import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";

/**
 * The cursor value of a delivery for a sort field.
 */
export function deliverySortValueOf(delivery: IWebhookDelivery, field: string): string {
  return field === "createdAt" ? delivery.createdAt.toISOString() : delivery.id;
}
