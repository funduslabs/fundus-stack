import type { IErasureJournal } from "./IErasureJournal.ts";
import type { IPseudonymKeys } from "./IPseudonymKeys.ts";
import type { ITableNames } from "./ITableNames.ts";

/** What every operation of a `Pseudonymizer` works with, checked once by `createPseudonymizer`. */
export interface IPseudonymizerContext {
  readonly names: ITableNames;
  readonly keys: IPseudonymKeys;
  readonly journal: IErasureJournal;
  readonly slug: string;
  readonly initialKeyVersion: number;
  readonly approvalsValidFrom: Date | undefined;
  readonly approvalMaxAgeMs: number;
}
