/** What the form of a customer service holds, as typed. */
export interface ICustomerServiceDraft {
  /** `x-` and a name; only when registering. */
  readonly slug: string;
  /** The name the administration shows; the slug when empty. */
  readonly name: string;
  /** The `https` base URL. */
  readonly url: string;
  /** The PEM of the authority of the server's certificate. */
  readonly certificateAuthority: string;
}
