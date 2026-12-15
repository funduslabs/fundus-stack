import type { ApiOperation } from "../../apiCoverage/interfaces/ApiOperation.ts";

/**
 * What `checkContractCoverage` checks.
 */
export interface ContractCoverageInput {
  /** The service's `coverage/` folder, as given to `defineContractSteps`. */
  readonly coverageDirectory: string;
  /**
   * The operations that address a resource of one tenant by path, which
   * the two-tenant probes must cover. By default every operation with a
   * path parameter that requires credentials.
   */
  readonly isTenantResourceOperation?: (operation: ApiOperation) => boolean;
}
