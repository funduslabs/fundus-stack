import type { ServiceAccountChanges } from "./ServiceAccountChanges.ts";

/**
 * The stored change of one service account.
 */
export interface UpdateServiceAccountRowInput {
  /** Id of the service account. */
  readonly serviceAccountId: string;
  /** The attributes to set. */
  readonly changes: ServiceAccountChanges;
}
