import type { SignInChanges } from "./SignInChanges.ts";

/**
 * A change of one sign-in.
 */
export interface UpdateSignInInput {
  /** Id of the sign-in. */
  readonly signInId: string;
  /** The columns to set; `updatedAt` is set as well. */
  readonly changes: SignInChanges;
}
