import type { IError, IResult } from "@fundusstack/core";
import type { ErasureJournalEntry } from "./ErasureJournalEntry.ts";
import type { ErasureJournalLookupInput } from "./ErasureJournalLookupInput.ts";
import type { PruneErasureJournalInput } from "./PruneErasureJournalInput.ts";
import type { PseudonymTenantInput } from "./PseudonymTenantInput.ts";

/**
 * The erasure journal (ADR 0013 §5.3): the subjects erased per tenant,
 * kept outside the backups of the product database for as long as the
 * longest backup retention plus a margin. `createSqlErasureJournal` keeps
 * it in a PostgreSQL database of its own.
 */
export interface ErasureJournal {
  /** Records an erased subject; recording the same entry again changes nothing. */
  append(entry: ErasureJournalEntry): Promise<IResult<void, IError>>;
  /** Whether the journal lists the subject under any key version it names. */
  contains(input: ErasureJournalLookupInput): Promise<IResult<boolean, IError>>;
  /** Every entry of a tenant, for the replay after a restore. */
  entries(input: PseudonymTenantInput): Promise<IResult<readonly ErasureJournalEntry[], IError>>;
  /** Deletes the entries erased before a time, once no backup needs them; returns how many. */
  prune(input: PruneErasureJournalInput): Promise<IResult<number, IError>>;
  /** Deletes every entry of a tenant (tenant purge); returns the key versions they named. */
  purge(input: PseudonymTenantInput): Promise<IResult<readonly number[], IError>>;
}
