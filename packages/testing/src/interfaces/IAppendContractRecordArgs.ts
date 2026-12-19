/**
 * One record of the contract steps for `checkContractCoverage`.
 */
export interface IAppendContractRecordArgs {
  /** The service's `coverage/` folder. */
  readonly coverageDirectory: string;
  /** `probes` for two-tenant probes. */
  readonly kind: "probes";
  /** The record, written as one JSON line. */
  readonly record: object;
}
