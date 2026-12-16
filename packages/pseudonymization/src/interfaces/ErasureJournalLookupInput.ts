import type { IError, IResult } from "@fundusstack/core";

/** What `ErasureJournal.contains` checks. */
export interface ErasureJournalLookupInput {
  /** The tenant. */
  readonly tenantId: string;
  /**
   * The subject's `lookup` under a key version the journal names, `undefined`
   * when that version is not stored: skip its entries.
   */
  lookupOf(keyVersion: number): Promise<IResult<string | undefined, IError>>;
}
