/**
 * A webhook delivery the receiver got.
 */
export interface WebhookDelivery {
  /** Path and query string the delivery was posted to. */
  readonly path: string;
  /** Request headers by lower-case name (`webhook-id`, `webhook-timestamp`, `webhook-signature`). */
  readonly headers: Readonly<Record<string, string>>;
  /** Raw body, as signed. */
  readonly body: string;
  /** When it arrived (epoch milliseconds). */
  readonly receivedAt: number;
}
