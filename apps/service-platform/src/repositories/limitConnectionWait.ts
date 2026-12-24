import { connectionWaitError } from "../errors/connectionWaitError.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { ILimitConnectionWaitArgs } from "../interfaces/ILimitConnectionWaitArgs.ts";

/**
 * Limits how long a transaction waits for a connection of the pool, which
 * the driver itself does not: after `waitMs` it fails with `503`
 * `database_unavailable`, and its work never runs, also when a connection
 * comes free later. Work that waits for a second connection while its
 * transaction holds the first gives the first back this way, so transactions
 * that wait for each other end by themselves. A transaction that has its
 * connection may take as long as it needs.
 *
 * @param database - The database over the pool, whose `transaction` is replaced.
 * @param input - The longest wait and what to do when it is exceeded.
 * @returns The same database.
 */
export function limitConnectionWait(
  database: IPlatformDatabase,
  input: ILimitConnectionWaitArgs,
): IPlatformDatabase {
  const begin = database.transaction.bind(database);
  const transaction: IPlatformDatabase["transaction"] = (work, config) =>
    new Promise((resolve, reject) => {
      let isGivenUp = false;
      const timer = setTimeout(() => {
        isGivenUp = true;
        input.onExceeded();
        reject(connectionWaitError(input.waitMs));
      }, input.waitMs);
      begin((open) => {
        clearTimeout(timer);
        // Nobody waits for the result any more: the connection goes straight back to the pool.
        return isGivenUp ? open.rollback() : work(open);
      }, config)
        .then(resolve, reject)
        .finally(() => clearTimeout(timer));
    });
  return Object.assign(database, { transaction });
}
