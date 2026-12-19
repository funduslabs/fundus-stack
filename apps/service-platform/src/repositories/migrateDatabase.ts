import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import { grantApplicationRole } from "./grantApplicationRole.ts";
import { MIGRATION_LOCK_KEY } from "../constants/MIGRATION_LOCK_KEY.ts";
import { MIGRATIONS_TABLE } from "../constants/MIGRATIONS_TABLE.ts";
import { platformSchema } from "../tables/platformSchema.ts";
import { readRoleName } from "./readRoleName.ts";

/**
 * Brings the `platform` schema up to date at start, as the owner role:
 * takes the migration advisory lock (replicas that start together wait for
 * each other), applies the Drizzle migrations not applied yet (forward
 * only) and grants the application role its rights on the tables.
 *
 * @param config - The platform configuration, whose `database` gives the owner URL and the application role.
 */
export async function migrateDatabase(config: IPlatformConfig): Promise<void> {
  const owner = postgres(config.database.ownerUrl, { max: 1, onnotice: () => {} });
  try {
    await owner`select pg_advisory_lock(${MIGRATION_LOCK_KEY})`;
    await migrate(drizzle({ client: owner }), {
      // `migrations/` in the working directory, where the image puts it next to `.output/`.
      migrationsFolder: resolve("migrations"),
      migrationsSchema: platformSchema.schemaName,
      migrationsTable: MIGRATIONS_TABLE,
    });
    await grantApplicationRole({ owner, applicationRole: readRoleName(config.database.url) });
    await owner`select pg_advisory_unlock(${MIGRATION_LOCK_KEY})`;
  } finally {
    await owner.end();
  }
}
