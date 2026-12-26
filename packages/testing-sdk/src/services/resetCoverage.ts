import { rmSync } from "node:fs";
import { join } from "node:path";
import { contractDirectoryOf } from "./contractDirectoryOf.ts";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * Run before Cucumber: removes the recorded API calls (`api/`), the saved
 * OpenAPI document (`openapi.json`), the V8 coverage of the service
 * process (`v8/`) and the contract records (`contract/`) of earlier runs,
 * so the gates and the line coverage count only this run.
 *
 * @param coverageDirectory - The coverage folder the service's tests write into.
 */
export function resetCoverage(coverageDirectory: string): void {
  rmSync(apiCallsDirectoryOf(coverageDirectory), { recursive: true, force: true });
  rmSync(openApiDocumentPathOf(coverageDirectory), { force: true });
  rmSync(join(coverageDirectory, "v8"), { recursive: true, force: true });
  rmSync(contractDirectoryOf(coverageDirectory), { recursive: true, force: true });
}
