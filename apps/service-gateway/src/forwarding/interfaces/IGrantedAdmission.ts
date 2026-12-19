/** The answer of `service-platform` that a call to a product may go on. */
export interface IGrantedAdmission {
  /** The call may go on. */
  readonly isGranted: true;
  /** The product's address. */
  readonly base: string;
  /** The path below the product and the query. */
  readonly path: string;
  /** The receiver's JWT the gateway got by token exchange, to send as bearer token. */
  readonly token: string;
  /** The hash of the client's credential that the gateway exchanged for the JWT. */
  readonly credentialHash: string;
  /**
   * For a customer service or a gateway route: the tenant, and the
   * authority of the server certificate; a gateway route without one
   * trusts the public authorities.
   */
  readonly tenant?: { readonly id: string; readonly authority?: string };
  /** Whether the call goes through a gateway route to a target outside the installation. */
  readonly isRoute: boolean;
}
