/**
 * The result of a coverage gate run after Cucumber (`checkApiCoverage`,
 * `checkContractCoverage`).
 */
export interface ICoverageGate {
  /** Whether the gate passed. */
  readonly hasPassed: boolean;
  /** The report, for the caller to print. */
  readonly report: string;
}
