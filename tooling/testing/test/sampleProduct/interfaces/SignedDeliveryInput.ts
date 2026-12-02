/**
 * A received webhook delivery and the secret it must be signed with.
 */
export interface SignedDeliveryInput {
  /** The secret, `whsec_<base64>`. */
  readonly secret: string;
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string | undefined>>;
  /** The raw body. */
  readonly body: string;
}
