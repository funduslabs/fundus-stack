import { join } from "node:path";

/**
 * The folder below the coverage folder where the contract steps record
 * two-tenant probes for `checkContractCoverage`.
 *
 * @param coverageDirectory - The coverage folder of the test run.
 * @returns The path of its `contract` folder.
 */
export function contractDirectoryOf(coverageDirectory: string): string {
  return join(coverageDirectory, "contract");
}
