/**
 * An address a delivery would connect to, and the exceptions allowed.
 */
export interface AddressCheckInput {
  /** IPv4 or IPv6 address. */
  readonly address: string;
  /** Private addresses the installation allows anyway, e.g. a receiver in its own network. */
  readonly allowed: readonly string[];
}
