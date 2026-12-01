import { rmSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { openApiDocumentPathOf } from "./openApiDocumentPathOf.ts";

/**
 * Run before Cucumber: removes the recorded API calls (`api/`), the saved
 * OpenAPI document (`openapi.json`) and the V8 coverage of the service
 * process (`v8/`) of earlier runs, so the gate and the line coverage count
 * only this run.
 */
export function resetCoverage(coverageDirectory: string): void {
  rmSync(apiCallsDirectoryOf(coverageDirectory), { recursive: true, force: true });
  rmSync(openApiDocumentPathOf(coverageDirectory), { force: true });
  rmSync(join(coverageDirectory, "v8"), { recursive: true, force: true });
}
