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
  /** The status the receiver answered with; absent while the answer was held. */
  readonly status?: number;
  /** When the receiver got it, before it answered (epoch milliseconds on the receiver's clock, as the platform's). */
  readonly receivedAt: number;
}
