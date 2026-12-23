/**
 * A request a mail service received, and the signing secret of its
 * configuration.
 */
export interface IVerifyMailServiceRequestArgs {
  /** The signing secret shared with the platform, `whsec_<base64>`. */
  readonly secret: string;
  /** The request headers by lower-case name: `webhook-id`, `webhook-timestamp` and `webhook-signature`. */
  readonly headers: Readonly<Record<string, string | undefined>>;
  /** The raw body exactly as received; empty for `GET /status`. */
  readonly body: string;
}
