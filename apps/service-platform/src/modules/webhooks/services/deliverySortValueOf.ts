import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";

/**
 * The cursor value of a delivery for a sort field.
 *
 * @param delivery - The delivery at the edge of the page.
 * @param field - The sort field; `createdAt`, else the id is used.
 * @returns The creation time as ISO 8601 for `createdAt`, else the id.
 */
export function deliverySortValueOf(delivery: IWebhookDelivery, field: string): string {
  return field === "createdAt" ? delivery.createdAt.toISOString() : delivery.id;
}
