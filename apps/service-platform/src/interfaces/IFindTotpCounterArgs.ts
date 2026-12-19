/**
 * What `findTotpCounter` checks.
 */
export interface IFindTotpCounterArgs {
  /** The base32 secret of the authenticator app. */
  readonly secret: string;
  /** The 6-digit code as entered. */
  readonly code: string;
  /** Now, in milliseconds since the epoch. */
  readonly at: number;
  /** The counter of the last accepted code of this app; `null` before the first. */
  readonly lastUsedCounter: number | null;
}
