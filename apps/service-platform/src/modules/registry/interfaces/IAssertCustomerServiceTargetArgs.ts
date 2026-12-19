/**
 * The address and trust of a customer service to check; a member left out is not checked.
 */
export interface IAssertCustomerServiceTargetArgs {
  /** Base URL. */
  readonly url?: string | undefined;
  /** PEM of the certificate authority. */
  readonly certificateAuthority?: string | undefined;
}
