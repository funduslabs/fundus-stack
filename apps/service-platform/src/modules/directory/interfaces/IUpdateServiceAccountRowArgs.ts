import type { IServiceAccountChanges } from "./IServiceAccountChanges.ts";

/**
 * The stored change of one service account.
 */
export interface IUpdateServiceAccountRowArgs {
  /** Id of the service account. */
  readonly serviceAccountId: string;
  /** The attributes to set. */
  readonly changes: IServiceAccountChanges;
}
