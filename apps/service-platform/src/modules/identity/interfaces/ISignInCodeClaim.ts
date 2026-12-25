/** The code a sign-in gets (`claimSignInCode`). */
export interface ISignInCodeClaim {
  /** The hash of the code: the new one, or the one that was mailed to the address before. */
  readonly codeHash: string;
  /** Whether the code is new and has to be mailed. */
  readonly isNew: boolean;
}
