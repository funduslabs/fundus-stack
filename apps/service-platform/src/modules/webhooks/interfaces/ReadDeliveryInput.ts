/**
 * What `GET /webhook/deliveries/{id}` asks for.
 */
export interface ReadDeliveryInput {
  /** Id of the delivery, `whd_…`. */
  readonly deliveryId: string;
  /** `include`, as sent. */
  readonly include?: string | undefined;
}
