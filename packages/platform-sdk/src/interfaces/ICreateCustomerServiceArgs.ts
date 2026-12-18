/** A customer service to register. */
export interface ICreateCustomerServiceArgs {
  /** `x-` and a name of lower-case letters, digits and hyphens; unique in the organisation, never changes. */
  readonly slug: string;
  /** Name the administration shows; the slug when left out. */
  readonly name?: string;
  /** Base URL of the service: `https`, without user name, password, query or fragment. */
  readonly url: string;
  /** PEM of the certificate authority (or authorities) of the service's server certificate. */
  readonly certificateAuthority: string;
  /** The service account with whose access token the service delivers its events. */
  readonly serviceAccountId?: string;
  /** `active` by default; `disabled` registers the service without letting the gateway reach it. */
  readonly status?: "active" | "disabled";
}
