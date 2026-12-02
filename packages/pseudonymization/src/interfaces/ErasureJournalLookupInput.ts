/** What `ErasureJournal.contains` checks. */
export interface ErasureJournalLookupInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The subject's `lookup` under a key version the journal names. */
  lookupOf(keyVersion: number): Promise<string>;
}
