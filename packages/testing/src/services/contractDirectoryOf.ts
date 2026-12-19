import { join } from "node:path";

/**
 * The folder below the coverage folder where the contract steps record
 * two-tenant probes for `checkContractCoverage`.
 */
export function contractDirectoryOf(coverageDirectory: string): string {
  return join(coverageDirectory, "contract");
}
