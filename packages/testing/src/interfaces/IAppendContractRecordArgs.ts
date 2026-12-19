/**
 * One record of the contract steps for `checkContractCoverage`.
 */
export interface IAppendContractRecordArgs {
  /** The service's `coverage/` folder. */
  readonly coverageDirectory: string;
  /** `probes` for two-tenant probes, `events` for outbox event checks. */
  readonly kind: "probes" | "events";
  /** The record, written as one JSON line. */
  readonly record: object;
}
