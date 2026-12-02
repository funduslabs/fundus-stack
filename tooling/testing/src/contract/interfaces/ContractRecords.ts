import type { ApiOperation } from "../../apiCoverage/interfaces/ApiOperation.ts";
import type { IsolationProbe } from "./IsolationProbe.ts";
import type { OutboxEventCheck } from "./OutboxEventCheck.ts";

/**
 * What `computeContractCoverage` compares.
 */
export interface ContractRecords {
  /** The operations of the service's document. */
  readonly operations: readonly ApiOperation[];
  /** The recorded two-tenant probes. */
  readonly probes: readonly IsolationProbe[];
  /** The recorded outbox event checks. */
  readonly events: readonly OutboxEventCheck[];
}
