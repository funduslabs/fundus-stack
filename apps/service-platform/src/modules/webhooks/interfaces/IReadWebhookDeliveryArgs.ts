/**
 * What `GET /webhook-deliveries/{id}` asks for.
 */
export interface IReadWebhookDeliveryArgs {
  /** Id of the delivery. */
  readonly deliveryId: string;
  /** `include`, as sent. */
  readonly include?: string | undefined;
}
