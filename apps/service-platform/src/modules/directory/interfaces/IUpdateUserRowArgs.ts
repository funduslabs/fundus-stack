import type { IUserChanges } from "./IUserChanges.ts";

/**
 * A change of one user.
 */
export interface IUpdateUserRowArgs {
  /** Id of the user. */
  readonly userId: string;
  /** What changes. */
  readonly changes: IUserChanges;
}
