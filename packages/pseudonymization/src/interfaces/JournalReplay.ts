/** The result of `Pseudonymizer.replayErasureJournal`. */
export interface JournalReplay {
  /** Restored mapping rows of erased subjects that were deleted. */
  readonly deleted: number;
}
