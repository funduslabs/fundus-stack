import { readFileSync } from "node:fs";
import { join } from "node:path";
import { appDirectory } from "../appDirectory.ts";

/**
 * The dates of the migrations in `migrations/meta/_journal.json`, in the
 * order they are applied. Drizzle applies a migration to an existing
 * database only if it is dated after the last one that database ran.
 */
export function readMigrationDates(): readonly number[] {
  const journal = JSON.parse(
    readFileSync(join(appDirectory, "migrations", "meta", "_journal.json"), "utf8"),
  ) as {
    readonly entries: readonly { readonly when: number }[];
  };
  return journal.entries.map((entry) => entry.when);
}
