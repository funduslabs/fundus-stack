import { join } from "node:path";

/**
 * Where each Cucumber process appends its recorded calls
 * (`calls-<pid>.ndjson`): `api/` in the coverage folder.
 *
 * @param coverageDirectory - The coverage folder of the test run.
 * @returns The path of its `api` folder.
 */
export function apiCallsDirectoryOf(coverageDirectory: string): string {
  return join(coverageDirectory, "api");
}
