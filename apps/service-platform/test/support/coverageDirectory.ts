import { join } from "node:path";
import { appDirectory } from "./appDirectory.ts";

/**
 * `apps/service-platform/coverage/` (git-ignored): the recorded API calls
 * (`api/`), the V8 coverage of the service process (`v8/`) and the reports.
 */
export const coverageDirectory = join(appDirectory, "coverage");
