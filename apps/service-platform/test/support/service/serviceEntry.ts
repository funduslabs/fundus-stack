import { join } from "node:path";
import { appDirectory } from "../appDirectory.ts";

/**
 * The service's build output started by the tests (`pnpm build` writes it;
 * turbo runs the build before `test`).
 */
export const serviceEntry = join(appDirectory, ".output", "server", "index.mjs");
