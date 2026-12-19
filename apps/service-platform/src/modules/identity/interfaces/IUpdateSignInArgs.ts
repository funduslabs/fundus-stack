import type { ISignInChanges } from "./ISignInChanges.ts";

/**
 * A change of one sign-in.
 */
export interface IUpdateSignInArgs {
  /** Id of the sign-in. */
  readonly signInId: string;
  /** The columns to set; `updatedAt` is set as well. */
  readonly changes: ISignInChanges;
}
