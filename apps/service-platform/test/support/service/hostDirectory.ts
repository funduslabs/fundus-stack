import { existsSync } from "node:fs";
import { join } from "node:path";
import { appDirectory } from "../appDirectory.ts";

/**
 * The build of `apps/app-platform`, which the run's image of `app-platform`
 * serves to the gateway (turbo builds it before `test:features`). Fails
 * when it is missing.
 */
export function hostDirectory(): string {
  const directory = join(appDirectory, "..", "app-platform", "dist");
  if (!existsSync(join(directory, "index.html"))) {
    throw new Error(`${directory} is missing; run pnpm build first (pnpm test:features does).`);
  }
  return directory;
}
