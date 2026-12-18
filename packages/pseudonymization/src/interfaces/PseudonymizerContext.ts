import type { ErasureJournal } from "./ErasureJournal.ts";
import type { PseudonymKeys } from "./PseudonymKeys.ts";
import type { TableNames } from "./TableNames.ts";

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
