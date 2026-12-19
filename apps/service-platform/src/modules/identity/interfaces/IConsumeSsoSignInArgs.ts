/**
 * The single sign-on whose `state` came back.
 */
export interface IConsumeSsoSignInArgs {
  /** SHA-256 of the `state` of the callback. */
  readonly stateHash: string;
}
