/**
 * A request on a sign-in from the browser that started it.
 */
export interface SignInRequestInput {
  /** Id of the sign-in. */
  readonly signInId: string;
  /** The secret of the interaction cookie; absent when the browser sent none. */
  readonly interactionSecret: string | undefined;
}
