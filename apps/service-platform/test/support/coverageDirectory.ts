import { join } from "node:path";
import { appDirectory } from "./appDirectory.ts";

/**
 * `apps/service-platform/coverage/` (git-ignored): the recorded API calls
 * (`api/`) and the reports.
 */
export const coverageDirectory = join(appDirectory, "coverage");
