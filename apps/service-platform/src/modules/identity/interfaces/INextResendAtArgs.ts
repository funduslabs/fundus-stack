/** What `nextResendAt` needs of a sign-in whose code was just decided. */
export interface INextResendAtArgs {
  /** The resends the sign-in has left. */
  readonly resendsRemaining: number;
  /** Now, in milliseconds. */
  readonly now: number;
  /** When the sign-in expires. */
  readonly expiresAt: Date;
  /** How long until the address can get the next mail, in milliseconds. */
  readonly nextMailInMs: number;
}
