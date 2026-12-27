import type { IErasureJournal } from "./IErasureJournal.ts";
import type { IPseudonymKeys } from "./IPseudonymKeys.ts";
import type { ITableNames } from "./ITableNames.ts";

/** What every operation of a `Pseudonymizer` works with, checked once by `createPseudonymizer`. */
export interface IPseudonymizerContext {
  /** The quoted table names. */
  readonly names: ITableNames;
  /** The tenant keys. */
  readonly keys: IPseudonymKeys;
  /** The erasure journal. */
  readonly journal: IErasureJournal;
  /** The service's slug, the start of its event types. */
  readonly slug: string;
  /** Key version of a tenant that has none recorded yet. */
  readonly initialKeyVersion: number;
  /** Re-identification approvals closed before this time are refused; `undefined` accepts every one. */
  readonly approvalsValidFrom: Date | undefined;
  /** How long after its approval a request can be used, in milliseconds. */
  readonly approvalMaxAgeMs: number;
}
