import type { PseudonymTenantInput } from "./PseudonymTenantInput.ts";

/** What `ErasureJournal.prune` deletes. */
export interface PruneErasureJournalInput extends PseudonymTenantInput {
  /** Entries erased before this time are deleted. */
  readonly erasedBefore: Date;
}
