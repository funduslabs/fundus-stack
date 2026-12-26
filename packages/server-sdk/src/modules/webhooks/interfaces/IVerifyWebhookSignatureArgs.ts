/**
 * What {@link verifyWebhookSignature} checks: a received delivery and the
 * subscription's secret.
 */
export interface IVerifyWebhookSignatureArgs {
  /** The subscription's signing secret, `whsec_<base64>`. */
  readonly secret: string;
  /** Request headers by lower-case name (`webhook-id`, `webhook-timestamp`, `webhook-signature`). */
  readonly headers: Readonly<Record<string, string | undefined>>;
  /** The raw body, as signed. */
  readonly body: string;
  /** How far the `webhook-timestamp` may be from now, in seconds (default 300). */
  readonly toleranceSeconds?: number;
}
