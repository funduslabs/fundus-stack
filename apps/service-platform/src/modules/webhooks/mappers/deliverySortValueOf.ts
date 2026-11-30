import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";

/**
 * The cursor value of a delivery for a sort field.
 */
export function deliverySortValueOf(delivery: WebhookDelivery, field: string): string {
  return field === "createdAt" ? delivery.createdAt.toISOString() : delivery.id;
}
