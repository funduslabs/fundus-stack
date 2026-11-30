import { join } from "node:path";

/**
 * Where each Cucumber process appends its recorded calls
 * (`calls-<pid>.ndjson`): `api/` in the coverage folder.
 */
export function apiCallsDirectoryOf(coverageDirectory: string): string {
  return join(coverageDirectory, "api");
}
