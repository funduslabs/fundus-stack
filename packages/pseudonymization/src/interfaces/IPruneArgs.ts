import type { IPseudonymTenant } from "./IPseudonymTenant.ts";

/** What `ErasureJournal.prune` deletes. */
export interface IPruneArgs extends IPseudonymTenant {
  /** Entries erased before this time are deleted. */
  readonly erasedBefore: Date;
}
