/**
 * What a Standard Webhooks signature covers.
 */
export interface WebhookSignatureInput {
  /** The signing secret, `whsec_<base64>`. */
  readonly secret: string;
  /** `webhook-id`: the event id. */
  readonly id: string;
  /** `webhook-timestamp`: seconds since the epoch. */
  readonly timestamp: number;
  /** The raw body. */
  readonly body: string;
}
