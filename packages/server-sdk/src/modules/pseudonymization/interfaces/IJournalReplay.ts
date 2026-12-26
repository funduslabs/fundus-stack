/** The result of `Pseudonymizer.replayErasureJournal`. */
export interface IJournalReplay {
  /** Restored mapping rows of erased subjects that were isDeleted. */
  readonly deleted: number;
}
