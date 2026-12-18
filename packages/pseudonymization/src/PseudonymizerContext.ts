import type { ErasureJournal } from "./interfaces/ErasureJournal.ts";
import type { PseudonymKeys } from "./interfaces/PseudonymKeys.ts";
import type { TableNames } from "./interfaces/TableNames.ts";

/** What every operation of a `Pseudonymizer` works with, checked once by `createPseudonymizer`. */
export interface PseudonymizerContext {
  readonly names: TableNames;
  readonly keys: PseudonymKeys;
  readonly journal: ErasureJournal;
  readonly slug: string;
  readonly initialKeyVersion: number;
  readonly approvalsValidFrom: Date | undefined;
  readonly approvalMaxAgeMs: number;
}
