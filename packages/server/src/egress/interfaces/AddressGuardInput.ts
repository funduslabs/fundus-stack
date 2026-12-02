/** Input of `createAddressGuard`. */
export interface AddressGuardInput {
  /**
   * Addresses (`10.0.0.5`) or networks (`10.0.0.0/8`, `fd00::/8`) refused
   * next to `alwaysForbiddenNetworks`, such as the addresses of the
   * service's own database and the platform's internal API.
   */
  readonly forbidden?: readonly string[];
  /**
   * Allows loopback (`127.0.0.0/8`, `::1`) for development and tests, where
   * the other end runs on the same host; default `false`. The rest of
   * `alwaysForbiddenNetworks` stays refused.
   */
  readonly allowLoopback?: boolean;
}
