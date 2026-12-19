/**
 * What `computeTotp` needs.
 */
export interface IComputeTotpArgs {
  /** The base32 secret of the authenticator app. */
  readonly secret: string;
  /** The time step counter: seconds since the epoch divided by 30. */
  readonly counter: number;
}
