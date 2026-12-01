import { readFileSync } from "node:fs";
import { join } from "node:path";
import { appDirectory } from "../appDirectory.ts";

/**
 * Number of migrations in `migrations/meta/_journal.json`.
 */
export function countMigrations(): number {
  const journal = JSON.parse(
    readFileSync(join(appDirectory, "migrations", "meta", "_journal.json"), "utf8"),
  ) as {
    readonly entries: readonly unknown[];
  };
  return journal.entries.length;
}
