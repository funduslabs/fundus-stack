import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { appDirectory } from "../appDirectory.ts";

/**
 * Applies the migrations up to and including the one tagged `tag`, the way
 * the service applies them at start (Drizzle, as the owner role, recorded in
 * `platform.__drizzle_migrations`), so that a service started later applies
 * only the rest: the database of an earlier version.
 */
export async function migrateDatabaseUpTo(input: {
  readonly ownerUrl: string;
  readonly tag: string;
  readonly directory: string;
}): Promise<void> {
  const source = join(appDirectory, "migrations");
  const journal = JSON.parse(readFileSync(join(source, "meta", "_journal.json"), "utf8")) as {
    readonly entries: readonly { readonly tag: string }[];
  };
  const last = journal.entries.findIndex((entry) => entry.tag === input.tag);
  if (last < 0) throw new Error(`No migration is tagged ${input.tag}.`);
  const entries = journal.entries.slice(0, last + 1);
  const folder = mkdtempSync(join(input.directory, "migrations-"));
  mkdirSync(join(folder, "meta"));
  for (const entry of entries) cpSync(join(source, `${entry.tag}.sql`), join(folder, `${entry.tag}.sql`));
  writeFileSync(join(folder, "meta", "_journal.json"), JSON.stringify({ ...journal, entries }));
  const owner = postgres(input.ownerUrl, { max: 1, onnotice: () => {} });
  try {
    await migrate(drizzle({ client: owner }), {
      migrationsFolder: folder,
      migrationsSchema: "platform",
      migrationsTable: "__drizzle_migrations",
    });
  } finally {
    await owner.end();
  }
}
