import type { IError, IResult } from "@fundusstack/core";
import type { IErasureJournalEntry } from "./IErasureJournalEntry.ts";
import type { IContainsArgs } from "./IContainsArgs.ts";
import type { IPruneArgs } from "./IPruneArgs.ts";
import type { IPseudonymTenant } from "./IPseudonymTenant.ts";

/**
 * The erasure journal (ADR 0013 §5.3): the subjects erased per tenant,
 * kept outside the backups of the product database for as long as the
 * longest backup retention plus a margin. `createSqlErasureJournal` keeps
 * it in a PostgreSQL database of its own.
 */
export interface IErasureJournal {
  /** Records an erased subject; recording the same entry again changes nothing. */
  append(entry: IErasureJournalEntry): Promise<IResult<void, IError>>;
  /** Whether the journal lists the subject under any key version it names. */
  contains(input: IContainsArgs): Promise<IResult<boolean, IError>>;
  /** Every entry of a tenant, for the replay after a restore. */
  entries(input: IPseudonymTenant): Promise<IResult<readonly IErasureJournalEntry[], IError>>;
  /** Deletes the entries erased before a time, once no backup needs them; returns how many. */
  prune(input: IPruneArgs): Promise<IResult<number, IError>>;
  /** Deletes every entry of a tenant (tenant purge); returns the key versions they named. */
  purge(input: IPseudonymTenant): Promise<IResult<readonly number[], IError>>;
}
