/** The code a sign-in gets (`claimSignInCode`). */
export interface ISignInCodeClaim {
  /** The hash of the code: the new one, or the one that was mailed to the address before. */
  readonly codeHash: string;
  /** Whether the code is new and is to be mailed (`countSignInCode`). */
  readonly isNew: boolean;
  /** How long until the address can get the next mail, in milliseconds. */
  readonly nextMailInMs: number;
}
