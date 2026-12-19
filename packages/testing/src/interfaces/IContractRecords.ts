import type { IApiCall } from "./IApiCall.ts";
import type { IApiOperation } from "./IApiOperation.ts";
import type { IIsolationProbe } from "./IIsolationProbe.ts";
import type { IOutboxEventCheck } from "./IOutboxEventCheck.ts";

/**
 * What `computeContractCoverage` compares.
 */
export interface IContractRecords {
  /** The operations of the service's document. */
  readonly operations: readonly IApiOperation[];
  /** The recorded two-tenant probes. */
  readonly probes: readonly IIsolationProbe[];
  /** The calls recorded for the API coverage gate. */
  readonly calls: readonly IApiCall[];
  /** The recorded outbox event checks. */
  readonly events: readonly IOutboxEventCheck[];
}
