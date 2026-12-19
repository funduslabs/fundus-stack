/**
 * A sign-in to start.
 */
export interface IStartSignInArgs {
  /** The address as entered. */
  readonly email: string;
  /** `user`, or `operator` on the operator address. */
  readonly principalType: "user" | "operator";
}
