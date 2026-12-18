/** Input of `createAddressGuard`. */
export interface ICreateAddressGuardArgs {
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
  readonly isLoopbackAllowed?: boolean;
  /**
   * Network-specific NAT64 prefixes of the installation, as `/96` networks
   * (`2001:db8:64::/96`). An address in one is checked as the IPv4 address
   * in its low 32 bits, like the well-known prefix `64:ff9b::/96`.
   */
  readonly nat64Prefixes?: readonly string[];
}
