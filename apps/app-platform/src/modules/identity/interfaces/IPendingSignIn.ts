/**
 * The sign-in in progress: its id, the address the code went to, and
 * whether it enrols an authenticator app, whose recovery codes are shown
 * only in the answer that completes it.
 */
export interface IPendingSignIn {
  /** The id of the sign-in. */
  readonly id: string;
  /** The address the code went to. */
  readonly email: string;
  /** Whether it enrols an authenticator app. */
  readonly enrolling?: boolean;
}
