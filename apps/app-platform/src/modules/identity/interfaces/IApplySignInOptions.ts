/** How the answer that `applySignIn` shows came about. */
export interface IApplySignInOptions {
  /** The address the user entered, before the sign-in is remembered. */
  readonly email?: string;
  /** Whether the answer comes from `GET`, not from the answer that completed it. */
  readonly isRead?: boolean;
}
