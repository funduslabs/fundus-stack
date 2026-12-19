import type { IApiOperation } from "./IApiOperation.ts";
import type { IIsolationProbe } from "./IIsolationProbe.ts";

/**
 * What `computeContractCoverage` compares.
 */
export interface IContractRecords {
  /** The operations of the service's document. */
  readonly operations: readonly IApiOperation[];
  /** The recorded two-tenant probes. */
  readonly probes: readonly IIsolationProbe[];
}
