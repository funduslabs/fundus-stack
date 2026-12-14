import type { UserChanges } from "./UserChanges.ts";

/**
 * A change of one user.
 */
export interface UpdateUserRowInput {
  /** Id of the user. */
  readonly userId: string;
  /** What changes. */
  readonly changes: UserChanges;
}
