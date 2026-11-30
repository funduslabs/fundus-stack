/**
 * An address a delivery would connect to, and the exceptions allowed.
 */
export interface AddressCheckInput {
  /** IPv4 or IPv6 address. */
  readonly address: string;
  /** `platform.webhooks.allowedPrivateAddresses`. */
  readonly allowed: readonly string[];
}
