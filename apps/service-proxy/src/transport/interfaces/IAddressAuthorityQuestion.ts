/** Which certificate authority is asked for: one origin of one tenant. */
export interface IAddressAuthorityQuestion {
  /** The tenant the call is made for. */
  readonly tenantId: string;
  /** The origin of the URL: scheme, host and port. */
  readonly origin: string;
}
