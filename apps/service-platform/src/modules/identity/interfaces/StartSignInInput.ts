/**
 * A sign-in to start.
 */
export interface StartSignInInput {
  /** The address as entered. */
  readonly email: string;
  /** `user`, or `operator` on the base host. */
  readonly principalType: "user" | "operator";
}
