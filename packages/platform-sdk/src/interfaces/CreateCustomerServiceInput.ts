/** A customer service to register. */
export interface CreateCustomerServiceInput {
  /** `x-` and a name of lower-case letters, digits and hyphens; unique in the organisation, never changes. */
  readonly slug: string;
  /** Base URL of the service: `https`, without user name, password, query or fragment. */
  readonly url: string;
  /** PEM of the certificate authority (or authorities) of the service's server certificate. */
  readonly certificateAuthority: string;
  /** `active` by default; `disabled` registers the service without letting the gateway reach it. */
  readonly status?: "active" | "disabled";
}
