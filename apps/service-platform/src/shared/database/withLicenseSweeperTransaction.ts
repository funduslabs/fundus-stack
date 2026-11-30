import { sql } from "drizzle-orm";
import type { DatabaseContext } from "./interfaces/DatabaseContext.ts";
import type { PlatformTransaction } from "./interfaces/PlatformTransaction.ts";
import { licenseSweeperSetting } from "./licenseSweeperSetting.ts";

/**
 * Runs work of the license sweeper in a transaction marked with
 * `app.license_sweeper` (`SET LOCAL`), which the licenses' row-level
 * security admits to reading the licenses of every tenant. Only the
 * sweeper's repository that finds due licenses uses it; each change runs
 * in a tenant transaction.
 */
export function withLicenseSweeperTransaction<TResult>(
  context: DatabaseContext,
  work: (database: PlatformTransaction) => Promise<TResult>,
): Promise<TResult> {
  return context.database.transaction(async (database) => {
    await database.execute(sql`select set_config(${licenseSweeperSetting}, 'on', true)`);
    return work(database);
  });
}
