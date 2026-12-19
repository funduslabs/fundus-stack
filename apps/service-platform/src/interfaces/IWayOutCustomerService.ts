/** What the gateway needs of a customer service that a call through the way out names. */
export interface IWayOutCustomerService {
  /** The registered base URL of the service; the call must stay on its origin. */
  readonly url: string;
  /** PEM of the authority of the service's server certificate. */
  readonly certificateAuthority: string;
}
