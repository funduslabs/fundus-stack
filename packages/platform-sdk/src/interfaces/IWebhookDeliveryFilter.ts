/** `filter[…]` of `webhookDeliveries.list`. */
export interface IWebhookDeliveryFilter {
  /** Deliveries to any of these subscriptions. */
  readonly subscription?: readonly string[];
  /** Deliveries in any of these states. */
  readonly status?: readonly ("pending" | "succeeded" | "failed" | "dead")[];
  /** Exact event types, e.g. `mcp-gateway.tool.called`. */
  readonly eventType?: readonly string[];
}
